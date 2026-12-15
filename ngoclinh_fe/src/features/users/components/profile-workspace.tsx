'use client';

import { useEffect, useRef, useState } from 'react';
import { Camera, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  useMediaLifecycle,
  type MediaSelection,
} from '@/features/media/hooks/useMediaLifecycle';
import type { UserProfile } from '../types/user.types';
import { ProfileForm } from './profile-form';

export function ProfileWorkspace({ profile }: { profile: UserProfile }) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [avatarSelection, setAvatarSelection] = useState<MediaSelection | null>(
    null,
  );

  const avatarController = useMediaLifecycle({
    initialKey: profile.avatar_key,
    onChange: (next) => setAvatarSelection(next),
  });

  const { rollback } = avatarController;
  useEffect(() => {
    return () => {
      void rollback();
    };
  }, [rollback]);

  const currentAvatarUrl = avatarSelection
    ? avatarSelection.url
    : (profile.avatar_url ?? null);

  const avatarDirty =
    avatarSelection !== null &&
    (avatarSelection.url !== (profile.avatar_url ?? null) ||
      avatarSelection.key !== (profile.avatar_key ?? null));

  const roleLabel = profile.role === 'admin' ? 'Quản trị viên' : 'Gia sư';

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      await avatarController.upload(file);
      toast.success('Đã tải ảnh lên. Nhấn Lưu thay đổi để cập nhật hồ sơ.');
    } catch {
      // Lỗi đã được useUploadMediaMutation thông báo qua toast
    }
  }

  return (
    <div className="grid items-start gap-7 min-[901px]:grid-cols-[0.85fr_1.15fr]">
      <div className="flex flex-col items-center">
        <figure className="relative mx-auto mt-2 w-full max-w-[380px] -rotate-3 border-2 border-[#2d2540] bg-white px-3 pt-3 pb-3.5 text-center text-[#2d2540] shadow-[5px_5px_0_var(--pink)]">
          <span aria-hidden="true" className="paper-tape" />

          <div className="group relative overflow-hidden border-2 border-[#2d2540]">
            {currentAvatarUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={currentAvatarUrl}
                alt={`Ảnh chân dung ${profile.full_name}`}
                className="block aspect-square w-full object-cover"
              />
            ) : (
              <div
                role="img"
                aria-label={`Ảnh đại diện ${profile.full_name}`}
                className="grid aspect-square w-full place-items-center bg-mint text-8xl font-extrabold leading-none text-[#2d2540]"
              >
                {profile.full_name.trim().slice(0, 1).toUpperCase() || '?'}
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              aria-label="Chọn ảnh đại diện"
              className="hidden"
              onChange={(e) => void handleFileChange(e)}
            />

            <div
              className={`absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-[#2d2540]/60 p-4 transition-opacity ${
                avatarController.isUploading
                  ? 'opacity-100'
                  : 'opacity-0 group-focus-within:opacity-100 group-hover:opacity-100'
              }`}
            >
              {avatarController.isUploading ? (
                <div className="flex flex-col items-center gap-2 text-white">
                  <span
                    className="state-spinner small border-white/40! border-t-white!"
                    aria-hidden="true"
                  />
                  <span className="text-xs font-bold">Đang tải ảnh...</span>
                </div>
              ) : (
                <div className="flex flex-wrap justify-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Camera className="size-4" aria-hidden="true" />
                    {currentAvatarUrl ? 'Đổi ảnh' : 'Tải ảnh'}
                  </Button>
                  {currentAvatarUrl && (
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      onClick={() => void avatarController.remove()}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                      Xóa ảnh
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>

          <figcaption className="pt-3.5 font-hand text-[30px] leading-[1.1]">
            {profile.full_name}
          </figcaption>
        </figure>

        <div className="relative z-[2] mt-6 w-full max-w-[290px] px-2 font-hand">
          <div className="relative rotate-2 border-2 border-border bg-primary px-3 pt-3.5 pb-2.5 text-[16px] leading-[1.3] text-[#2d2540] shadow-[4px_4px_0_var(--border)]">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-[9px] left-1/2 -ml-5 h-4 w-10 -rotate-3 bg-[#4fd8d9]/80"
            />
            <small className="mb-0.5 block font-sans text-[10.5px] font-bold uppercase tracking-wider">
              {roleLabel}
            </small>
            <div className="break-all">Email: {profile.login_email}</div>
            <div>
              Username:{' '}
              {profile.username ? `@${profile.username}` : 'Chưa cập nhật'}
            </div>
          </div>
        </div>
      </div>

      <Card tone="mint" className="p-5 sm:p-6">
        <CardTitle>Thông tin cá nhân</CardTitle>
        <ProfileForm
          profile={profile}
          avatarSelection={avatarSelection}
          avatarDirty={avatarDirty}
          isAvatarUploading={avatarController.isUploading}
          onSaved={() => void avatarController.commit()}
        />
      </Card>
    </div>
  );
}
