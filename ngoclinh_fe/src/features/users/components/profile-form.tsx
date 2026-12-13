'use client';

import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { KeyRound, Save } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Field } from '@/components/ui/field';
import { Button, buttonVariants } from '@/components/ui/button';
import { ApiError } from '@/lib/api-error';
import { applyFormApiError } from '@/lib/form-error';
import type { MediaSelection } from '@/features/media/hooks/useMediaLifecycle';
import { profileSchema, type ProfileInput } from '../schemas/profile.schema';
import { profileKeys, useUpdateProfileMutation } from '../queries/useProfileQuery';
import type { UserProfile } from '../types/user.types';

export function ProfileForm({
  profile,
  avatarSelection,
  avatarDirty = false,
  isAvatarUploading = false,
  onSaved,
}: {
  profile: UserProfile;
  avatarSelection?: MediaSelection | null;
  avatarDirty?: boolean;
  isAvatarUploading?: boolean;
  onSaved?: () => void;
}) {
  const queryClient = useQueryClient();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: profile.full_name,
      phone: profile.phone ?? '',
      contact_email: profile.contact_email ?? '',
    },
  });

  const mutation = useUpdateProfileMutation();

  async function submit(input: ProfileInput) {
    try {
      await mutation.mutateAsync({
        ...input,
        phone: input.phone || null,
        contact_email: input.contact_email || null,
        ...(avatarDirty && avatarSelection
          ? {
              avatar_url: avatarSelection.url,
              avatar_key: avatarSelection.key,
            }
          : {}),
        row_version: profile.row_version,
      });
      onSaved?.();
    } catch (error) {
      applyFormApiError(
        error,
        setError,
        ['full_name', 'phone', 'contact_email'],
        'Không thể lưu hồ sơ.',
      );
    }
  }

  const canSave = (isDirty || avatarDirty) && !isAvatarUploading;

  return (
    <form
      method="post"
      className="grid gap-4"
      noValidate
      onSubmit={handleSubmit(submit)}
    >
      <Field id="full_name" label="Họ và tên" error={errors.full_name?.message}>
        <Input
          id="full_name"
          autoComplete="name"
          className="bg-white shadow-[3px_3px_0_var(--primary)]"
          aria-invalid={!!errors.full_name}
          aria-describedby={errors.full_name ? 'full_name-error' : undefined}
          {...register('full_name')}
        />
      </Field>

      <div className="grid gap-4 min-[601px]:grid-cols-2">
        <Field id="phone" label="Số điện thoại" error={errors.phone?.message}>
          <Input
            id="phone"
            type="tel"
            autoComplete="tel"
            className="bg-white shadow-[3px_3px_0_var(--primary)]"
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? 'phone-error' : undefined}
            {...register('phone')}
          />
        </Field>
        <Field
          id="contact_email"
          label="Email liên hệ"
          error={errors.contact_email?.message}
        >
          <Input
            id="contact_email"
            type="email"
            autoComplete="email"
            className="bg-white shadow-[3px_3px_0_var(--primary)]"
            aria-invalid={!!errors.contact_email}
            aria-describedby={
              errors.contact_email ? 'contact_email-error' : undefined
            }
            {...register('contact_email')}
          />
        </Field>
      </div>

      {errors.root?.message && (
        <p role="alert" className="text-sm text-destructive">
          {errors.root.message}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" loading={mutation.isPending} disabled={!canSave}>
          <Save />
          Lưu thay đổi
        </Button>
        <Link
          href="/profile/password"
          className={buttonVariants({ variant: 'secondary' })}
        >
          <KeyRound className="size-4" aria-hidden="true" />
          Đổi mật khẩu
        </Link>
        {mutation.error instanceof ApiError &&
          mutation.error.status === 409 && (
            <Button
              variant="secondary"
              onClick={() =>
                void queryClient.invalidateQueries({ queryKey: profileKeys.me })
              }
            >
              Tải bản mới
            </Button>
          )}
      </div>
    </form>
  );
}
