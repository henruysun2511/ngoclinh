'use client';

import { useMemo, useState } from 'react';
import {
  Eye,
  Lock,
  Megaphone,
  Pencil,
  Search,
  Send,
  ShieldOff,
} from 'lucide-react';
import { toast } from 'sonner';
import { DataTable, type Column } from '@/components/common/data-table';
import { PageHeader } from '@/components/common/page-header';
import { EmptyState, LoadingState } from '@/components/common/states';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input, Textarea } from '@/components/ui/input';
import { SelectDropdown } from '@/components/ui/select';
import { useProfile } from '@/features/users/queries/useProfileQuery';
import {
  useBroadcastHistoryQuery,
  useBroadcastTutorsQuery,
  useCreateBroadcastMutation,
  useToggleBroadcastStatusMutation,
  useUpdateBroadcastMutation,
} from '../queries/useBroadcastsQuery';
import type {
  AdminBroadcast,
  BroadcastBlockingMode,
  BroadcastMotionDirection,
  BroadcastTargetScope,
} from '../types/broadcast.types';
import { DIRECTION_OPTIONS } from '../constant/broadcasts.constant';
import { MiniBroadcastWalker } from './mini-broadcast-walker';

export function AdminMiniBroadcastView() {
  const { data: currentUser } = useProfile();
  const [identityMode, setIdentityMode] = useState<'current' | 'meo'>('meo');
  const [senderName, setSenderName] = useState('');
  const [senderAvatar, setSenderAvatar] = useState<string | null>(null);
  const [direction, setDirection] =
    useState<BroadcastMotionDirection>('LEFT_TO_RIGHT');
  const [blockingMode, setBlockingMode] =
    useState<BroadcastBlockingMode>('DISMISSIBLE');
  const [targetScope, setTargetScope] =
    useState<BroadcastTargetScope>('ALL_TUTORS');
  const [recipientIds, setRecipientIds] = useState<string[]>([]);
  const [tutorSearch, setTutorSearch] = useState('');
  const [message, setMessage] = useState(
    'Alo alo! Nhớ kiểm tra lịch dạy hôm nay và xác nhận buổi học nhé!',
  );
  const [liveTestOpen, setLiveTestOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const tutorsQuery = useBroadcastTutorsQuery(true);
  const historyQuery = useBroadcastHistoryQuery(true, 'MINI_MARQUEE');
  const createMutation = useCreateBroadcastMutation();
  const updateMutation = useUpdateBroadcastMutation();
  const toggleMutation = useToggleBroadcastStatusMutation();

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

  const resolvedSenderName =
    senderName ||
    (identityMode === 'meo'
      ? 'Admin Mèo'
      : currentUser?.full_name || 'Ban quản trị');

  const resolvedSenderAvatar =
    senderAvatar ||
    (identityMode === 'meo'
      ? '/images/admin-meo-avatar.svg'
      : currentUser?.avatar_url ?? '/images/teacher-avatar.jpg');

  function selectIdentity(mode: 'current' | 'meo') {
    setIdentityMode(mode);
    if (mode === 'meo') {
      setSenderName('Admin Mèo');
      setSenderAvatar('/images/admin-meo-avatar.svg');
    } else {
      setSenderName(currentUser?.full_name || 'Ban quản trị');
      setSenderAvatar(currentUser?.avatar_url ?? '/images/teacher-avatar.jpg');
    }
  }

  function toggleRecipient(id: string) {
    setRecipientIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const text = message.trim();
    if (!text) {
      toast.error('Vui lòng nhập nội dung thông điệp mini.');
      return;
    }
    if (targetScope === 'SELECTED' && recipientIds.length === 0) {
      toast.error('Vui lòng chọn ít nhất 1 tài khoản nhận.');
      return;
    }

    const payload = {
      tone: identityMode === 'meo' ? ('fun' as const) : ('formal' as const),
      kind: 'info' as const,
      blocking_mode: blockingMode,
      target_scope: targetScope,
      display_style: 'MINI_MARQUEE' as const,
      motion_direction: direction,
      recipient_ids: targetScope === 'SELECTED' ? recipientIds : undefined,
      sender_name: resolvedSenderName.trim(),
      sender_role: 'Thông điệp mini',
      sender_avatar_url: resolvedSenderAvatar,
      title: `Mini: ${text.slice(0, 60)}`,
      message: text,
    };

    try {
      if (editingId) {
        await updateMutation.mutateAsync({ id: editingId, input: payload });
        setEditingId(null);
      } else {
        await createMutation.mutateAsync(payload);
      }
    } catch {
      // Handled by mutation toast
    }
  }

  function handleLoadForResend(row: AdminBroadcast) {
    const isMeo =
      row.sender_avatar_url === '/images/admin-meo-avatar.svg' ||
      row.sender_name === 'Admin Mèo';
    setEditingId(row.id);
    setIdentityMode(isMeo ? 'meo' : 'current');
    setSenderName(row.sender_name);
    setSenderAvatar(row.sender_avatar_url ?? null);
    setDirection(row.motion_direction ?? 'LEFT_TO_RIGHT');
    setBlockingMode(row.blocking_mode);
    setTargetScope(row.target_scope);
    setRecipientIds(row.recipients?.map((r) => r.user_id) ?? []);
    setMessage(row.message);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    toast.success(
      'Đã nạp thông điệp mini vào khung soạn. Chỉnh sửa rồi bấm Cập nhật & gửi lại.',
    );
  }

  function handleCancelEdit() {
    setEditingId(null);
    setIdentityMode('meo');
    setSenderName('');
    setSenderAvatar(null);
    setDirection('LEFT_TO_RIGHT');
    setBlockingMode('DISMISSIBLE');
    setTargetScope('ALL_TUTORS');
    setRecipientIds([]);
    setMessage(
      'Alo alo! Nhớ kiểm tra lịch dạy hôm nay và xác nhận buổi học nhé!',
    );
  }

  const history = historyQuery.data ?? [];

  const columns: Column<AdminBroadcast>[] = [
    {
      key: 'message',
      header: 'Thông điệp mini',
      render: (row) => (
        <div className="max-w-[260px]">
          <b className="block truncate font-extrabold">{row.message}</b>
          <small className="text-xs text-muted-foreground">
            {row.sender_name}
          </small>
        </div>
      ),
    },
    {
      key: 'direction',
      header: 'Hướng chạy',
      render: (row) => (
        <span className="text-xs font-semibold">
          {DIRECTION_OPTIONS.find((d) => d.value === row.motion_direction)
            ?.label ?? 'Ngang: Trái → Phải'}
        </span>
      ),
    },
    {
      key: 'mode',
      header: 'Chế độ',
      render: (row) =>
        row.blocking_mode === 'BLOCKING' ? (
          <Badge tone="pink">Không thể gỡ</Badge>
        ) : (
          <Badge tone="mint">Có thể tắt</Badge>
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
      key: 'status',
      header: 'Trạng thái',
      render: (row) =>
        row.is_active ? (
          <Badge tone="yellow">Đang chạy</Badge>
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
            onClick={() => handleLoadForResend(row)}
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
        eyebrow="QUẢN TRỊ · THÔNG ĐIỆP MINI"
        title="Thông điệp mini"
        description="Avatar Admin kèm bong bóng lời nhắn ngắn chạy ngang hoặc dọc trên màn hình gia sư."
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.05fr_0.95fr] xl:items-start">
        <Card tone="mint" className="p-5">
          <h2 className="text-[19px] font-extrabold">Soạn thông điệp mini</h2>
          <p className="mt-1 mb-4 text-xs text-muted-foreground">
            Cấu hình hướng di chuyển, danh tính Admin và tài khoản nhận.
          </p>

          {editingId && (
            <div className="mb-4 flex items-center justify-between gap-2 rounded-lg border-2 border-border bg-amber-100 px-3 py-2 text-xs font-bold text-ink">
              <span>
                Đang chỉnh sửa thông điệp mini — bấm{' '}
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
            <div className="space-y-2">
              <label className="text-xs font-bold">Danh tính người gửi</label>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={identityMode === 'current' ? 'primary' : 'secondary'}
                  onClick={() => selectIdentity('current')}
                >
                  Admin hiện tại ({currentUser?.full_name || 'Tôi'})
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={identityMode === 'meo' ? 'primary' : 'secondary'}
                  onClick={() => selectIdentity('meo')}
                >
                  Admin Mèo
                </Button>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold">Tên hiển thị *</label>
              <Input
                value={resolvedSenderName}
                maxLength={60}
                onChange={(e) => setSenderName(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold">Hướng di chuyển</label>
              <div className="grid grid-cols-2 gap-2">
                {DIRECTION_OPTIONS.map(({ value, label, Icon }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setDirection(value)}
                    className={`flex items-center gap-2 border-2 border-border px-3 py-2 text-left text-xs font-bold transition-colors ${
                      direction === value
                        ? 'bg-primary shadow-[3px_3px_0_#2d2540]'
                        : 'bg-white hover:bg-cream'
                    }`}
                  >
                    <Icon className="size-4 shrink-0" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold">Chế độ tắt</label>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setBlockingMode('DISMISSIBLE')}
                  className={`border-2 border-border p-2.5 text-left text-xs transition-colors ${
                    blockingMode === 'DISMISSIBLE'
                      ? 'bg-primary shadow-[3px_3px_0_#2d2540]'
                      : 'bg-white hover:bg-cream'
                  }`}
                >
                  <b className="block font-extrabold">Có thể tắt (nút ×)</b>
                  <span className="text-[11px] text-muted-foreground">
                    Gia sư có thể bấm × trên bubble để ẩn.
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setBlockingMode('BLOCKING')}
                  className={`border-2 border-border p-2.5 text-left text-xs transition-colors ${
                    blockingMode === 'BLOCKING'
                      ? 'bg-pink shadow-[3px_3px_0_#2d2540]'
                      : 'bg-white hover:bg-cream'
                  }`}
                >
                  <b className="flex items-center gap-1 font-extrabold">
                    <Lock className="size-3" />
                    Không thể gỡ
                  </b>
                  <span className="text-[11px] text-muted-foreground">
                    Chạy liên tục cho đến khi Admin thu hồi.
                  </span>
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold">Đối tượng nhận</label>
              <SelectDropdown
                value={targetScope}
                onChange={(v) => setTargetScope(v as BroadcastTargetScope)}
                options={[
                  {
                    value: 'ALL_TUTORS',
                    label: `Tất cả gia sư (${tutors.length} tài khoản)`,
                  },
                  { value: 'SELECTED', label: 'Chọn tài khoản cụ thể' },
                ]}
              />

              {targetScope === 'SELECTED' && (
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
                        setRecipientIds(
                          recipientIds.length === tutors.length
                            ? []
                            : tutors.map((t) => t.id),
                        )
                      }
                    >
                      {recipientIds.length === tutors.length
                        ? 'Bỏ chọn'
                        : 'Chọn tất cả'}
                    </Button>
                  </div>

                  <div className="max-h-36 divide-y divide-border/15 overflow-y-auto text-xs">
                    {filteredTutors.map((t) => (
                      <label
                        key={t.id}
                        className="flex cursor-pointer items-center gap-2.5 py-1.5 hover:bg-cream"
                      >
                        <input
                          type="checkbox"
                          checked={recipientIds.includes(t.id)}
                          onChange={() => toggleRecipient(t.id)}
                          className="size-4 accent-[#b8326a]"
                        />
                        <span className="font-bold">{t.full_name}</span>
                        <span className="text-muted-foreground">{t.email}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold">
                Nội dung ngắn trên bubble chat *
              </label>
              <Textarea
                rows={3}
                maxLength={200}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
              <div className="text-right text-[11px] text-muted-foreground tabular-nums">
                {message.length}/200 ký tự
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setLiveTestOpen((v) => !v)}
              >
                <Eye className="size-4" />
                {liveTestOpen ? 'Tắt chạy thử màn hình' : 'Xem thử trên màn hình'}
              </Button>
              <Button
                type="submit"
                loading={createMutation.isPending || updateMutation.isPending}
              >
                <Send className="size-4" />
                {editingId ? 'Cập nhật & gửi lại' : 'Gửi thông điệp mini'}
              </Button>
            </div>
          </form>
        </Card>

        {/* Right: Contained Animation Preview */}
        <Card className="p-5">
          <h2 className="text-[19px] font-extrabold">Xem trước chuyển động</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Di chuột vào avatar hoặc bubble để tạm dừng đọc.
          </p>

          <div
            className="relative mt-3.5 h-[320px] overflow-hidden border-2 border-border"
            style={{
              backgroundColor: '#fffdf7',
              backgroundImage:
                'linear-gradient(rgba(45,37,64,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(45,37,64,0.07) 1px, transparent 1px)',
              backgroundSize: '22px 22px',
            }}
          >
            <MiniBroadcastWalker
              contained
              data={{
                sender_name: resolvedSenderName,
                sender_avatar_url: resolvedSenderAvatar,
                message,
                blocking_mode: blockingMode,
                motion_direction: direction,
              }}
              onDismiss={
                blockingMode === 'DISMISSIBLE'
                  ? () => toast.info('Bấm × sẽ đóng thông điệp mini.')
                  : undefined
              }
            />
          </div>
        </Card>
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[19px] font-extrabold">
            Lịch sử thông điệp mini
          </h2>
          <Badge tone="neutral">{history.length} thông điệp</Badge>
        </div>

        {historyQuery.isLoading ? (
          <LoadingState label="Đang tải lịch sử..." />
        ) : (
          <DataTable
            caption="Danh sách thông điệp mini đã phát"
            rows={history}
            rowKey={(row) => row.id}
            columns={columns}
            emptyState={
              <EmptyState
                framed={false}
                title="Chưa có thông điệp mini nào"
                description="Soạn và gửi thông điệp mini đầu tiên ở khung phía trên."
              />
            }
          />
        )}
      </section>

      {liveTestOpen && (
        <MiniBroadcastWalker
          data={{
            sender_name: resolvedSenderName,
            sender_avatar_url: resolvedSenderAvatar,
            message,
            blocking_mode: 'DISMISSIBLE',
            motion_direction: direction,
          }}
          onDismiss={() => setLiveTestOpen(false)}
        />
      )}
    </div>
  );
}
