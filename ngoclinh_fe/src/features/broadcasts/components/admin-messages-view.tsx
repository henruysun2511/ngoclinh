'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BatteryCharging,
  Camera,
  Coffee,
  Eye,
  Lock,
  Megaphone,
  Pencil,
  RotateCcw,
  Search,
  Send,
  ShieldAlert,
  ShieldOff,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { DataTable, type Column } from '@/components/common/data-table';
import { PageHeader } from '@/components/common/page-header';
import { EmptyState, LoadingState } from '@/components/common/states';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
import { Input, Textarea } from '@/components/ui/input';
import { SelectDropdown } from '@/components/ui/select';
import { useProfile } from '@/features/users/queries/useProfileQuery';
import {
  useBroadcastHistoryQuery,
  useBroadcastTutorsQuery,
  useCreateBroadcastMutation,
  useDeleteBroadcastImageMutation,
  useToggleBroadcastStatusMutation,
  useUpdateBroadcastMutation,
  useUploadBroadcastImageMutation,
} from '../queries/useBroadcastsQuery';
import { broadcastsService } from '../services/broadcasts.service';
import type {
  AdminBroadcast,
  BroadcastBlockingMode,
  BroadcastKind,
  BroadcastTargetScope,
  BroadcastTone,
} from '../types/broadcast.types';
import { BroadcastCard } from './broadcast-card';

const ALLOWED_IMAGE_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

interface DraftState {
  tone: BroadcastTone;
  kind: BroadcastKind;
  blocking_mode: BroadcastBlockingMode;
  target_scope: BroadcastTargetScope;
  recipient_ids: string[];
  sender_name: string;
  sender_role: string;
  sender_avatar_url: string | null;
  title: string;
  message: string;
  signature: string;
  image_url: string | null;
  image_key: string | null;
}

const PRESETS: Record<string, Partial<DraftState>> = {
  cheer: {
    tone: 'fun',
    kind: 'cheer',
    blocking_mode: 'DISMISSIBLE',
    sender_name: 'Admin Mèo',
    sender_role: 'Trạm sạc năng lượng gia sư',
    title: 'Trạm sạc năng lượng giữa tuần!',
    message:
      'Hôm nay cô/thầy đã dạy rất chăm chỉ rồi. Nhớ uống đủ nước, giãn cơ 5 phút và kiểm tra lại lịch dạy ngày mai nhé!',
    signature: 'Mèo cổ vũ cô hết mình!',
  },
  fee: {
    tone: 'fun',
    kind: 'info',
    blocking_mode: 'DISMISSIBLE',
    sender_name: 'Admin Mèo',
    sender_role: 'Ban tài chính Sổ Gia Sư',
    title: 'Nhắc nhẹ: Đến kỳ tổng kết học phí!',
    message:
      'Cuối tháng rồi, cô/thầy nhớ xác nhận đầy đủ các buổi học đã dạy để hệ thống chốt bảng học phí chính xác nhất nhé.',
    signature: 'Chúc cô thu học phí suôn sẻ!',
  },
  rest: {
    tone: 'fun',
    kind: 'cheer',
    blocking_mode: 'DISMISSIBLE',
    sender_name: 'Admin Mèo',
    sender_role: 'Trạm cứu hộ gia sư',
    title: 'Cảnh báo: Pin sắp cạn rồi đó!',
    message:
      'Dạy xong ca tối nhớ nghỉ ngơi sớm, đừng thức khuya soạn giáo án quá giờ nha!',
    signature: 'Ngủ ngon nha cô!',
  },
  warning: {
    tone: 'formal',
    kind: 'warning',
    blocking_mode: 'BLOCKING',
    sender_name: 'Ban quản trị',
    sender_role: 'Quản trị hệ thống Ngọc Linh',
    title: 'Thông báo bảo trì hệ thống khẩn cấp',
    message:
      'Hệ thống đang tiến hành nâng cấp dữ liệu trong ít phút. Vui lòng tạm dừng thao tác cho đến khi thông báo này được gỡ bỏ.',
    signature: 'Trân trọng, Ban quản trị',
  },
};

function createDefaultDraft(): DraftState {
  return {
    tone: 'fun',
    kind: 'cheer',
    blocking_mode: 'DISMISSIBLE',
    target_scope: 'ALL_TUTORS',
    recipient_ids: [],
    sender_name: '',
    sender_role: 'Quản trị hệ thống',
    sender_avatar_url: null,
    title: PRESETS.cheer.title ?? '',
    message: PRESETS.cheer.message ?? '',
    signature: PRESETS.cheer.signature ?? '',
    image_url: null,
    image_key: null,
  };
}

export function AdminMessagesView() {
  const { data: currentUser } = useProfile();
  const [draft, setDraft] = useState<DraftState>(createDefaultDraft);
  const [identityMode, setIdentityMode] = useState<'current' | 'meo'>('current');
  const [tutorSearch, setTutorSearch] = useState('');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [viewingBroadcast, setViewingBroadcast] =
    useState<AdminBroadcast | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const pendingImageKeyRef = useRef<string | null>(null);
  const uploadedSessionKeysRef = useRef<Set<string>>(new Set());

  const tutorsQuery = useBroadcastTutorsQuery(true);
  const historyQuery = useBroadcastHistoryQuery(true, 'POPUP');
  const createMutation = useCreateBroadcastMutation();
  const updateMutation = useUpdateBroadcastMutation();
  const toggleMutation = useToggleBroadcastStatusMutation();
  const uploadMutation = useUploadBroadcastImageMutation();
  const deleteImageMutation = useDeleteBroadcastImageMutation();

  useEffect(() => {
    pendingImageKeyRef.current = draft.image_key;
  }, [draft.image_key]);

  useEffect(() => {
    const sessionKeys = uploadedSessionKeysRef.current;
    return () => {
      const key = pendingImageKeyRef.current;
      if (key && sessionKeys.has(key)) {
        void broadcastsService.deleteImage(key).catch(() => {});
      }
    };
  }, []);

  const resolvedSenderName =
    draft.sender_name ||
    (identityMode === 'meo'
      ? 'Admin Mèo'
      : currentUser?.full_name || 'Ban quản trị');

  const resolvedSenderAvatar =
    draft.sender_avatar_url ||
    (identityMode === 'meo'
      ? '/images/admin-meo-avatar.svg'
      : currentUser?.avatar_url ?? '/images/teacher-avatar.jpg');

  const resolvedDraft = useMemo(
    () => ({
      ...draft,
      sender_name: resolvedSenderName,
      sender_avatar_url: resolvedSenderAvatar,
    }),
    [draft, resolvedSenderName, resolvedSenderAvatar],
  );

  const tutors = useMemo(() => tutorsQuery.data ?? [], [tutorsQuery.data]);
  const filteredTutors = useMemo(() => {
    const q = tutorSearch.trim().toLocaleLowerCase('vi');
    if (!q) return tutors;
    return tutors.filter((t) =>
      [t.full_name, t.username ?? '', t.email]
        .join(' ')
        .toLocaleLowerCase('vi')
        .includes(q),
    );
  }, [tutors, tutorSearch]);

  function applyPreset(key: string) {
    const p = PRESETS[key];
    if (!p) return;
    setDraft((prev) => ({
      ...prev,
      ...p,
      sender_name:
        identityMode === 'meo'
          ? 'Admin Mèo'
          : currentUser?.full_name || prev.sender_name,
      sender_avatar_url:
        identityMode === 'meo'
          ? '/images/admin-meo-avatar.svg'
          : currentUser?.avatar_url ?? '/images/teacher-avatar.jpg',
    }));
  }

  function toggleRecipient(id: string) {
    setDraft((prev) => {
      const exists = prev.recipient_ids.includes(id);
      return {
        ...prev,
        recipient_ids: exists
          ? prev.recipient_ids.filter((x) => x !== id)
          : [...prev.recipient_ids, id],
      };
    });
  }

  async function handleImageSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!ALLOWED_IMAGE_MIMES.has(file.type)) {
      toast.error('Chỉ hỗ trợ ảnh (PNG, JPG, WebP, GIF).');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error('Dung lượng ảnh tối đa 5 MB.');
      return;
    }

    const oldKey = draft.image_key;
    try {
      const uploaded = await uploadMutation.mutateAsync(file);
      uploadedSessionKeysRef.current.add(uploaded.key);
      setDraft((prev) => ({
        ...prev,
        image_url: uploaded.url,
        image_key: uploaded.key,
      }));
      if (
        oldKey &&
        oldKey !== uploaded.key &&
        uploadedSessionKeysRef.current.has(oldKey)
      ) {
        uploadedSessionKeysRef.current.delete(oldKey);
        deleteImageMutation.mutate(oldKey);
      }
    } catch {
      // Handled by mutation toast
    }
  }

  function handleRemoveImage() {
    const oldKey = draft.image_key;
    setDraft((prev) => ({ ...prev, image_url: null, image_key: null }));
    if (oldKey && uploadedSessionKeysRef.current.has(oldKey)) {
      uploadedSessionKeysRef.current.delete(oldKey);
      deleteImageMutation.mutate(oldKey);
    }
  }

  function handleLoadForEditAndResend(row: AdminBroadcast) {
    const isMeo =
      row.sender_avatar_url === '/images/admin-meo-avatar.svg' ||
      row.sender_name === 'Admin Mèo';
    setIdentityMode(isMeo ? 'meo' : 'current');
    setEditingId(row.id);
    setDraft({
      tone: row.tone,
      kind: row.kind,
      blocking_mode: row.blocking_mode,
      target_scope: row.target_scope,
      recipient_ids: row.recipients?.map((r) => r.user_id) ?? [],
      sender_name: row.sender_name,
      sender_role: row.sender_role,
      sender_avatar_url: row.sender_avatar_url ?? null,
      title: row.title,
      message: row.message,
      signature: row.signature ?? '',
      image_url: row.image_url ?? null,
      image_key: row.image_key ?? null,
    });
    setViewingBroadcast(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    toast.success(
      'Đã nạp thông điệp vào khung soạn. Chỉnh sửa rồi bấm Cập nhật & gửi lại.',
    );
  }

  function handleCancelEdit() {
    if (
      draft.image_key &&
      uploadedSessionKeysRef.current.has(draft.image_key)
    ) {
      deleteImageMutation.mutate(draft.image_key);
      uploadedSessionKeysRef.current.delete(draft.image_key);
    }
    pendingImageKeyRef.current = null;
    setEditingId(null);
    setDraft(createDefaultDraft());
  }

  function selectSenderIdentity(mode: 'current' | 'meo') {
    setIdentityMode(mode);
    if (mode === 'meo') {
      setDraft((prev) => ({
        ...prev,
        sender_name: 'Admin Mèo',
        sender_avatar_url: '/images/admin-meo-avatar.svg',
      }));
    } else {
      setDraft((prev) => ({
        ...prev,
        sender_name: currentUser?.full_name || 'Ban quản trị',
        sender_avatar_url:
          currentUser?.avatar_url ?? '/images/teacher-avatar.jpg',
      }));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (
      !resolvedDraft.sender_name.trim() ||
      !resolvedDraft.title.trim() ||
      !resolvedDraft.message.trim()
    ) {
      toast.error('Vui lòng nhập đầy đủ Người gửi, Tiêu đề và Nội dung.');
      return;
    }
    if (
      resolvedDraft.target_scope === 'SELECTED' &&
      resolvedDraft.recipient_ids.length === 0
    ) {
      toast.error('Vui lòng chọn ít nhất 1 tài khoản nhận thông điệp.');
      return;
    }

    const payload = {
      tone: resolvedDraft.tone,
      kind: resolvedDraft.kind,
      blocking_mode: resolvedDraft.blocking_mode,
      target_scope: resolvedDraft.target_scope,
      recipient_ids:
        resolvedDraft.target_scope === 'SELECTED'
          ? resolvedDraft.recipient_ids
          : undefined,
      sender_name: resolvedDraft.sender_name.trim(),
      sender_role: resolvedDraft.sender_role.trim() || 'Quản trị hệ thống',
      sender_avatar_url: resolvedDraft.sender_avatar_url,
      title: resolvedDraft.title.trim(),
      message: resolvedDraft.message.trim(),
      signature: resolvedDraft.signature.trim() || null,
      image_url: resolvedDraft.image_url,
      image_key: resolvedDraft.image_key,
    };

    try {
      if (editingId) {
        await updateMutation.mutateAsync({ id: editingId, input: payload });
        setEditingId(null);
        if (resolvedDraft.image_key) {
          uploadedSessionKeysRef.current.delete(resolvedDraft.image_key);
        }
        pendingImageKeyRef.current = null;
        setDraft(createDefaultDraft());
      } else {
        await createMutation.mutateAsync(payload);
        if (resolvedDraft.image_key) {
          uploadedSessionKeysRef.current.delete(resolvedDraft.image_key);
        }
        pendingImageKeyRef.current = null;
        setDraft((prev) => ({ ...prev, image_url: null, image_key: null }));
      }
    } catch {
      // Handled by mutation toast
    }
  }

  const history = historyQuery.data ?? [];

  const columns: Column<AdminBroadcast>[] = [
    {
      key: 'title',
      header: 'Thông điệp',
      render: (row) => (
        <div className="max-w-[260px]">
          <b className="block truncate font-extrabold">{row.title}</b>
          <small className="text-xs text-muted-foreground">
            {row.sender_name}
          </small>
        </div>
      ),
    },
    {
      key: 'mode',
      header: 'Chế độ',
      render: (row) =>
        row.blocking_mode === 'BLOCKING' ? (
          <Badge tone="pink">Không thể gỡ</Badge>
        ) : (
          <Badge tone="mint">Có thể bỏ qua</Badge>
        ),
    },
    {
      key: 'target',
      header: 'Người nhận',
      render: (row) => (
        <span className="text-xs font-semibold">
          {row.target_scope === 'ALL_TUTORS'
            ? `Tất cả (${row.recipient_count ?? 0})`
            : `${row.recipient_count ?? 0} tài khoản`}
        </span>
      ),
    },
    {
      key: 'ack',
      header: 'Đã đọc',
      render: (row) => (
        <span className="text-xs font-bold tabular-nums">
          {row.acknowledged_count ?? 0}/{row.recipient_count ?? 0}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Trạng thái',
      render: (row) =>
        row.is_active ? (
          <Badge tone="yellow">Đang phát</Badge>
        ) : (
          <Badge tone="neutral">Đã thu hồi</Badge>
        ),
    },
    {
      key: 'actions',
      header: 'Thao tác',
      render: (row) => (
        <div className="flex flex-wrap gap-1.5">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() => setViewingBroadcast(row)}
          >
            <Eye className="size-3.5" />
            Xem
          </Button>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() => handleLoadForEditAndResend(row)}
          >
            <Pencil className="size-3.5" />
            Sửa & gửi lại
          </Button>
          <Button
            type="button"
            size="sm"
            variant={row.is_active ? 'pink' : 'secondary'}
            loading={
              toggleMutation.isPending &&
              toggleMutation.variables?.id === row.id
            }
            onClick={() =>
              toggleMutation.mutate({
                id: row.id,
                is_active: !row.is_active,
              })
            }
          >
            {row.is_active ? (
              <>
                <ShieldOff className="size-3.5" />
                Thu hồi
              </>
            ) : (
              <>
                <Megaphone className="size-3.5" />
                Bật lại
              </>
            )}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="QUẢN TRỊ · THÔNG ĐIỆP"
        title="Thông điệp từ Admin"
        description="Soạn, xem trước và phát thông điệp nổi giữa màn hình tới gia sư theo thời gian thực."
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.08fr_0.92fr] xl:items-start">
        {/* Left: Composer */}
        <Card tone="mint" className="p-5">
          <h2 className="text-[19px] font-extrabold">Soạn thông điệp</h2>
          <p className="mt-1 mb-4 text-xs text-muted-foreground">
            Chọn chế độ bắt buộc (khóa thao tác) hoặc có thể bỏ qua, và chọn
            tài khoản nhận thông điệp.
          </p>

          {editingId && (
            <div className="mb-4 flex items-center justify-between gap-2 rounded-lg border-2 border-border bg-amber-100 px-3 py-2 text-xs font-bold text-ink">
              <span>
                Đang chỉnh sửa thông điệp đã gửi — bấm{' '}
                <b>Cập nhật &amp; gửi lại</b> để cập nhật và phát lại.
              </span>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={handleCancelEdit}
              >
                Hủy chỉnh sửa
              </Button>
            </div>
          )}

          <form onSubmit={(e) => void handleSubmit(e)} className="grid gap-4">
            <div>
              <span className="mb-1.5 block text-xs font-extrabold">
                Chọn mẫu có sẵn
              </span>
              <div className="flex flex-wrap gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => applyPreset('cheer')}
                >
                  <Coffee className="size-3.5" aria-hidden="true" />
                  Trạm sạc gia sư
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => applyPreset('fee')}
                >
                  <Wallet className="size-3.5" aria-hidden="true" />
                  Nhắc học phí
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => applyPreset('rest')}
                >
                  <BatteryCharging className="size-3.5" aria-hidden="true" />
                  Hết pin
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => applyPreset('warning')}
                >
                  <ShieldAlert className="size-3.5" aria-hidden="true" />
                  Bảo trì nghiêm túc
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold">Danh tính người gửi</label>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={identityMode === 'current' ? 'primary' : 'secondary'}
                  onClick={() => selectSenderIdentity('current')}
                >
                  Admin hiện tại ({currentUser?.full_name || 'Tôi'})
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={identityMode === 'meo' ? 'primary' : 'secondary'}
                  onClick={() => selectSenderIdentity('meo')}
                >
                  Admin Mèo
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-bold">Phong cách popup</label>
                <SelectDropdown
                  value={draft.tone}
                  onChange={(v) =>
                    setDraft((p) => ({ ...p, tone: v as BroadcastTone }))
                  }
                  options={[
                    { value: 'fun', label: 'Hài hước · Admin Mèo' },
                    { value: 'formal', label: 'Nghiêm túc · Ban quản trị' },
                  ]}
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold">Loại thông điệp</label>
                <SelectDropdown
                  value={draft.kind}
                  onChange={(v) =>
                    setDraft((p) => ({ ...p, kind: v as BroadcastKind }))
                  }
                  options={[
                    { value: 'info', label: 'Thông báo' },
                    { value: 'cheer', label: 'Động viên' },
                    { value: 'warning', label: 'Lưu ý / Cảnh báo' },
                  ]}
                />
              </div>
            </div>

            {/* Blocking mode */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold">
                Chế độ hiển thị trên màn hình người nhận
              </label>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() =>
                    setDraft((p) => ({ ...p, blocking_mode: 'DISMISSIBLE' }))
                  }
                  className={`border-2 border-border p-2.5 text-left text-xs transition-colors ${
                    draft.blocking_mode === 'DISMISSIBLE'
                      ? 'bg-primary shadow-[3px_3px_0_#2d2540]'
                      : 'bg-white hover:bg-cream'
                  }`}
                >
                  <b className="block font-extrabold">Có thể bỏ qua</b>
                  <span className="text-[11px] text-muted-foreground">
                    Người dùng bấm Đã đọc / Để sau để tiếp tục dùng hệ thống.
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setDraft((p) => ({ ...p, blocking_mode: 'BLOCKING' }))
                  }
                  className={`border-2 border-border p-2.5 text-left text-xs transition-colors ${
                    draft.blocking_mode === 'BLOCKING'
                      ? 'bg-pink shadow-[3px_3px_0_#2d2540]'
                      : 'bg-white hover:bg-cream'
                  }`}
                >
                  <b className="flex items-center gap-1 font-extrabold">
                    <Lock className="size-3" />
                    Không thể gỡ (Bắt buộc)
                  </b>
                  <span className="text-[11px] text-muted-foreground">
                    Khóa màn hình người nhận cho đến khi Admin thu hồi.
                  </span>
                </button>
              </div>
            </div>

            {/* Target accounts */}
            <div className="space-y-2">
              <label className="text-xs font-bold">Đối tượng nhận</label>
              <SelectDropdown
                value={draft.target_scope}
                onChange={(v) =>
                  setDraft((p) => ({
                    ...p,
                    target_scope: v as BroadcastTargetScope,
                  }))
                }
                options={[
                  {
                    value: 'ALL_TUTORS',
                    label: `Tất cả gia sư (${tutors.length} tài khoản)`,
                  },
                  { value: 'SELECTED', label: 'Chọn tài khoản cụ thể' },
                ]}
              />

              {draft.target_scope === 'SELECTED' && (
                <div className="rounded border-2 border-border bg-white p-2.5">
                  <div className="mb-2 flex items-center gap-2">
                    <div className="relative flex-1">
                      <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        value={tutorSearch}
                        onChange={(e) => setTutorSearch(e.target.value)}
                        placeholder="Tìm tài khoản gia sư..."
                        className="h-8 pl-8 text-xs"
                      />
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        setDraft((p) => ({
                          ...p,
                          recipient_ids:
                            p.recipient_ids.length === tutors.length
                              ? []
                              : tutors.map((t) => t.id),
                        }))
                      }
                    >
                      {draft.recipient_ids.length === tutors.length
                        ? 'Bỏ chọn'
                        : 'Chọn tất cả'}
                    </Button>
                  </div>

                  <div className="max-h-40 divide-y divide-border/15 overflow-y-auto text-xs">
                    {filteredTutors.map((t) => {
                      const checked = draft.recipient_ids.includes(t.id);
                      return (
                        <label
                          key={t.id}
                          className="flex cursor-pointer items-center gap-2.5 py-1.5 hover:bg-cream"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleRecipient(t.id)}
                            className="size-4 accent-[#b8326a]"
                          />
                          <div className="min-w-0 flex-1">
                            <b className="block truncate">{t.full_name}</b>
                            <small className="text-[11px] text-muted-foreground">
                              {t.username ? `@${t.username} · ` : ''}
                              {t.email}
                            </small>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold">Danh tính người gửi</label>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={identityMode === 'current' ? 'primary' : 'secondary'}
                  onClick={() => selectSenderIdentity('current')}
                >
                  Admin hiện tại ({currentUser?.full_name || 'Tôi'})
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={identityMode === 'meo' ? 'primary' : 'secondary'}
                  onClick={() => selectSenderIdentity('meo')}
                >
                  Admin Mèo
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-xs font-bold">Người gửi *</label>
                <Input
                  value={resolvedSenderName}
                  maxLength={60}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, sender_name: e.target.value }))
                  }
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold">Vai trò / đơn vị</label>
                <Input
                  value={draft.sender_role}
                  maxLength={80}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, sender_role: e.target.value }))
                  }
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold">Tiêu đề *</label>
              <Input
                value={draft.title}
                maxLength={120}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, title: e.target.value }))
                }
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold">Nội dung *</label>
              <Textarea
                rows={4}
                maxLength={1500}
                value={draft.message}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, message: e.target.value }))
                }
              />
              <div className="text-right text-[11px] text-muted-foreground tabular-nums">
                {draft.message.length}/1500 ký tự
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold">
                Lời ký tên / lời chúc
              </label>
              <Input
                value={draft.signature}
                maxLength={100}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, signature: e.target.value }))
                }
              />
            </div>

            {/* Optional 1 image attachment */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold">
                Ảnh đính kèm thông điệp (tối đa 1 ảnh, ≤ 5 MB)
              </label>
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={(e) => void handleImageSelect(e)}
              />

              {draft.image_url ? (
                <div className="inline-flex items-start gap-2 rounded border-2 border-border bg-white p-1.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={draft.image_url}
                    alt="Ảnh thông điệp"
                    className="h-20 w-24 border border-border object-cover"
                  />
                  <div className="flex flex-col gap-1">
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      loading={uploadMutation.isPending}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Camera className="size-3.5" />
                      Đổi ảnh
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      onClick={handleRemoveImage}
                    >
                      <Trash2 className="size-3.5" />
                      Xóa ảnh
                    </Button>
                  </div>
                </div>
              ) : (
                <div>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    loading={uploadMutation.isPending}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Camera className="size-3.5" />
                    Chọn ảnh minh họa
                  </Button>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setPreviewOpen(true)}
              >
                <Eye className="size-4" />
                Xem thử popup
              </Button>
              <Button
                type="submit"
                loading={createMutation.isPending || updateMutation.isPending}
                disabled={uploadMutation.isPending}
              >
                <Send className="size-4" />
                {editingId ? 'Cập nhật & gửi lại' : 'Gửi thông điệp'}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={handleCancelEdit}
              >
                <RotateCcw className="size-3.5" />
                Khôi phục mẫu
              </Button>
            </div>
          </form>
        </Card>

        {/* Right: Live Receiver Preview */}
        <Card className="p-5">
          <h2 className="text-[19px] font-extrabold">Màn hình người nhận</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Xem trước nội dung ngay khi nhập. Popup thật sẽ phủ lên màn hình
            tài khoản nhận.
          </p>

          <div
            className="mt-3.5 border-2 border-dashed border-border p-4 sm:p-6"
            style={{
              backgroundColor: '#fffdf7',
              backgroundImage:
                'linear-gradient(rgba(45,37,64,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(45,37,64,0.07) 1px, transparent 1px)',
              backgroundSize: '22px 22px',
            }}
          >
            <BroadcastCard data={resolvedDraft} mode="inline" />
          </div>
        </Card>
      </div>

      {/* History Table */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[19px] font-extrabold">Lịch sử thông điệp</h2>
          <Badge tone="neutral">{history.length} thông điệp</Badge>
        </div>

        {historyQuery.isLoading ? (
          <LoadingState label="Đang tải lịch sử thông điệp..." />
        ) : (
          <DataTable
            caption="Danh sách thông điệp đã phát"
            rows={history}
            rowKey={(row) => row.id}
            columns={columns}
            emptyState={
              <EmptyState
                framed={false}
                title="Chưa có thông điệp nào"
                description="Soạn và gửi thông điệp đầu tiên ở khung phía trên."
              />
            }
          />
        )}
      </section>

      {/* Preview Popup Overlay (matching linh-admin.html broadcast-dialog) */}
      {previewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Xem thử popup thông điệp"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#1d1730]/65 p-4 backdrop-blur-[3px]"
        >
          <div className="my-auto w-full max-w-[540px]">
            <BroadcastCard
              data={resolvedDraft}
              mode="preview"
              onAcknowledge={() => setPreviewOpen(false)}
              onDismissLocal={() => setPreviewOpen(false)}
            />
          </div>
        </div>
      )}

      {/* View History Item Modal */}
      <Dialog
        open={Boolean(viewingBroadcast)}
        onOpenChange={(open) => {
          if (!open) setViewingBroadcast(null);
        }}
        code="CHI TIẾT THÔNG ĐIỆP"
        title={viewingBroadcast?.title ?? 'Thông điệp'}
        footer={
          <div className="flex flex-wrap gap-2">
            {viewingBroadcast && (
              <Button
                type="button"
                onClick={() => handleLoadForEditAndResend(viewingBroadcast)}
              >
                <Pencil className="size-4" />
                Chỉnh sửa & gửi lại
              </Button>
            )}
            <Button
              variant="secondary"
              onClick={() => setViewingBroadcast(null)}
            >
              <X className="size-4" />
              Đóng
            </Button>
          </div>
        }
      >
        {viewingBroadcast && (
          <div className="space-y-4 py-2">
            <BroadcastCard
              data={viewingBroadcast}
              mode="inline"
            />
            {viewingBroadcast.recipients &&
              viewingBroadcast.recipients.length > 0 && (
                <div className="border-2 border-border bg-cream p-3 text-xs">
                  <b className="mb-2 block">
                    Danh sách người nhận ({viewingBroadcast.recipients.length})
                  </b>
                  <div className="max-h-40 space-y-1 overflow-y-auto">
                    {viewingBroadcast.recipients.map((r) => (
                      <div
                        key={r.user_id}
                        className="flex items-center justify-between gap-2"
                      >
                        <span className="font-semibold">{r.full_name}</span>
                        {r.acknowledged_at ? (
                          <Badge tone="mint">Đã xác nhận</Badge>
                        ) : (
                          <Badge tone="neutral">Chưa đọc</Badge>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
          </div>
        )}
      </Dialog>
    </div>
  );
}
