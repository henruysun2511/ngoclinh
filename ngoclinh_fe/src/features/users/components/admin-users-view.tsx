'use client';

import { useState } from 'react';
import { Lock, Pencil, Plus, ShieldCheck, Unlock } from 'lucide-react';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { DataTable, type Column } from '@/components/common/data-table';
import { PageHeader } from '@/components/common/page-header';
import { Pagination } from '@/components/common/pagination';
import { EmptyState, ErrorState } from '@/components/common/states';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAdminUsersFilter } from '../hooks/useAdminUsersFilter';
import { useProfile } from '../queries/useProfileQuery';
import {
  useAdminUsersQuery,
  useChangeUserRoleMutation,
  useChangeUserStatusMutation,
} from '../queries/useAdminUsersQuery';
import type { AdminUser, UserRole } from '../types/user.types';
import { CreateUserDialog } from './create-user-dialog';
import { EditUserCredentialsDialog } from './edit-user-credentials-dialog';

type PendingAction =
  | { kind: 'role'; user: AdminUser; nextRole: UserRole }
  | { kind: 'status'; user: AdminUser; nextActive: boolean };

export function AdminUsersView() {
  const { data: currentUser } = useProfile();
  const {
    searchInput,
    setSearchInput,
    roleFilter,
    setRoleFilter,
    statusFilter,
    setStatusFilter,
    setPage,
    queryParams,
    hasActiveFilters,
    resetFilters,
  } = useAdminUsersFilter(10);
  const [createOpen, setCreateOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(
    null,
  );

  const roleMutation = useChangeUserRoleMutation();
  const statusMutation = useChangeUserStatusMutation();

  const { data, isPending, error, refetch } = useAdminUsersQuery(queryParams);

  async function handleConfirmAction() {
    if (!pendingAction) return;
    try {
      if (pendingAction.kind === 'role') {
        await roleMutation.mutateAsync({
          id: pendingAction.user.id,
          input: {
            role: pendingAction.nextRole,
            row_version: pendingAction.user.row_version,
          },
        });
      } else {
        await statusMutation.mutateAsync({
          id: pendingAction.user.id,
          input: {
            is_active: pendingAction.nextActive,
            row_version: pendingAction.user.row_version,
          },
        });
      }
      setPendingAction(null);
    } catch {
      // Error toast and cache invalidation are handled by mutation hooks
      setPendingAction(null);
    }
  }

  const columns: Column<AdminUser>[] = [
    {
      key: 'account',
      header: 'Tài khoản',
      render: (row) => (
        <div className="flex items-center gap-2.5">
          {row.avatar_url ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={row.avatar_url}
              alt={row.full_name}
              className="size-[34px] shrink-0 rounded-full border-2 border-border object-cover"
            />
          ) : (
            <span
              aria-hidden="true"
              className="grid size-[34px] shrink-0 place-items-center rounded-full border-2 border-border bg-mint text-[13px] font-extrabold text-[#2d2540]"
            >
              {row.full_name.trim().slice(0, 1).toUpperCase() || '?'}
            </span>
          )}
          <div className="grid gap-0.5">
            <div className="flex flex-wrap items-center gap-2 font-bold">
              <span>{row.full_name}</span>
              {row.id === currentUser?.id && (
                <Badge tone="neutral">Bạn</Badge>
              )}
            </div>
            {row.username && (
              <span className="text-xs text-muted-foreground">
                @{row.username}
              </span>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'email',
      header: 'Email',
      render: (row) => (
        <span className="text-[13px] text-foreground">{row.login_email}</span>
      ),
    },
    {
      key: 'role',
      header: 'Vai trò',
      render: (row) =>
        row.role === 'admin' ? (
          <Badge tone="pink">Admin</Badge>
        ) : (
          <Badge tone="yellow">Gia sư</Badge>
        ),
    },
    {
      key: 'status',
      header: 'Trạng thái',
      render: (row) =>
        row.is_active ? (
          <Badge tone="mint">Đang hoạt động</Badge>
        ) : (
          <Badge tone="neutral">Đã khóa</Badge>
        ),
    },
    {
      key: 'contact',
      header: 'Liên hệ',
      render: (row) => (
        <div className="grid gap-0.5 text-xs text-muted-foreground">
          <span>{row.phone || '—'}</span>
          {row.contact_email && <span>{row.contact_email}</span>}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Thao tác',
      render: (row) => {
        const isSelf = row.id === currentUser?.id;
        const nextRole: UserRole = row.role === 'admin' ? 'tutor' : 'admin';
        const nextActive = !row.is_active;

        return (
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="secondary"
              title="Đổi email / username"
              onClick={() => setEditingUser(row)}
            >
              <Pencil className="size-3.5" aria-hidden="true" />
              Sửa email/user
            </Button>
            <Button
              size="sm"
              variant="secondary"
              disabled={isSelf}
              title={
                isSelf
                  ? 'Không thể đổi vai trò của chính bạn'
                  : `Chuyển sang ${nextRole === 'admin' ? 'Admin' : 'Gia sư'}`
              }
              onClick={() =>
                setPendingAction({ kind: 'role', user: row, nextRole })
              }
            >
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              {nextRole === 'admin' ? 'Lên Admin' : 'Về Gia sư'}
            </Button>
            <Button
              size="sm"
              variant={row.is_active ? 'destructive' : 'secondary'}
              disabled={isSelf}
              title={
                isSelf
                  ? 'Không thể khóa tài khoản đang đăng nhập'
                  : row.is_active
                    ? 'Khóa tài khoản'
                    : 'Mở khóa tài khoản'
              }
              onClick={() =>
                setPendingAction({ kind: 'status', user: row, nextActive })
              }
            >
              {row.is_active ? (
                <>
                  <Lock className="size-3.5" aria-hidden="true" />
                  Khóa
                </>
              ) : (
                <>
                  <Unlock className="size-3.5" aria-hidden="true" />
                  Mở khóa
                </>
              )}
            </Button>
          </div>
        );
      },
    },
  ];

  const isMutating = roleMutation.isPending || statusMutation.isPending;

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="QUẢN TRỊ HỆ THỐNG"
        title="Quản lý tài khoản"
        description="Cấp mới, phân quyền và kiểm soát trạng thái truy cập cho admin và gia sư."
        action={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="size-4" aria-hidden="true" />
            Cấp tài khoản
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Lọc theo vai trò">
          {(
            [
              { value: 'all', label: 'Tất cả' },
              { value: 'admin', label: 'Admin' },
              { value: 'tutor', label: 'Gia sư' },
            ] as const
          ).map((item) => {
            const active = roleFilter === item.value;
            return (
              <button
                key={item.value}
                type="button"
                aria-pressed={active}
                onClick={() => setRoleFilter(item.value)}
                className={
                  active
                    ? 'rounded-[30px] border-2 border-border bg-pink px-3 py-1.5 text-xs font-bold text-foreground shadow-[3px_3px_0_var(--border)]'
                    : 'rounded-[30px] border-2 border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted'
                }
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Lọc theo trạng thái">
          {(
            [
              { value: 'active', label: 'Đang hoạt động' },
              { value: 'locked', label: 'Đã khóa' },
            ] as const
          ).map((item) => {
            const active = statusFilter === item.value;
            return (
              <button
                key={item.value}
                type="button"
                aria-pressed={active}
                onClick={() => setStatusFilter(active ? 'all' : item.value)}
                className={
                  active
                    ? 'rounded-[30px] border-2 border-border bg-mint px-3 py-1.5 text-xs font-bold text-foreground shadow-[3px_3px_0_var(--border)]'
                    : 'rounded-[30px] border-2 border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted'
                }
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex w-full min-w-[190px] border-2 border-border bg-white shadow-[3px_3px_0_var(--primary)] focus-within:outline-[2px] focus-within:outline-ring focus-within:outline-offset-[2px] sm:ml-auto sm:w-auto">
          <input
            type="search"
            aria-label="Tìm tài khoản"
            placeholder="Tìm tên, email, @username..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="min-w-0 flex-1 border-0 bg-white px-[11px] py-2 text-xs font-medium text-foreground outline-none! placeholder:text-muted-foreground"
          />
          <span
            aria-hidden="true"
            className="border-l-2 border-border bg-pink px-2.5 py-2 text-xs font-bold text-[#2d2540]"
          >
            Tìm
          </span>
        </div>
      </div>

      {error ? (
        <ErrorState
          message={error.message}
          onRetry={() => void refetch()}
        />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={data?.items ?? []}
            rowKey={(row) => row.id}
            caption="Danh sách tài khoản hệ thống"
            loading={isPending}
            emptyState={
              hasActiveFilters ? (
                <EmptyState
                  framed={false}
                  variant="search"
                  title="Không tìm thấy tài khoản phù hợp"
                  description="Không có tài khoản nào khớp với từ khóa hoặc bộ lọc đang chọn."
                  note="Thử đổi điều kiện lọc xem sao nhé!"
                  action={
                    <Button variant="secondary" onClick={resetFilters}>
                      Xóa bộ lọc
                    </Button>
                  }
                />
              ) : (
                <EmptyState
                  framed={false}
                  variant="empty"
                  title="Chưa có tài khoản nào"
                  description="Hãy cấp tài khoản đầu tiên để bắt đầu quản lý."
                  action={
                    <Button onClick={() => setCreateOpen(true)}>
                      <Plus className="size-4" aria-hidden="true" />
                      Cấp tài khoản
                    </Button>
                  }
                />
              )
            }
          />

          {data && data.total > 0 && (
            <Pagination
              page={data.page}
              pageSize={data.page_size}
              total={data.total}
              onPageChange={setPage}
            />
          )}
        </>
      )}

      <CreateUserDialog open={createOpen} onOpenChange={setCreateOpen} />

      <EditUserCredentialsDialog
        user={editingUser}
        onOpenChange={(open) => {
          if (!open) setEditingUser(null);
        }}
      />

      <ConfirmDialog
        open={!!pendingAction}
        onOpenChange={(open) => {
          if (!open) setPendingAction(null);
        }}
        loading={isMutating}
        title={
          pendingAction?.kind === 'role'
            ? `Đổi vai trò của ${pendingAction.user.full_name}?`
            : pendingAction?.nextActive
              ? `Mở khóa tài khoản ${pendingAction.user.full_name}?`
              : `Khóa tài khoản ${pendingAction?.user.full_name}?`
        }
        description={
          pendingAction?.kind === 'role'
            ? `Tài khoản sẽ được chuyển sang vai trò ${pendingAction.nextRole === 'admin' ? 'Admin' : 'Gia sư'} và toàn bộ phiên đăng nhập hiện tại sẽ bị thu hồi.`
            : pendingAction?.nextActive
              ? 'Tài khoản sẽ có thể đăng nhập lại vào hệ thống.'
              : 'Tài khoản sẽ bị chặn đăng nhập và toàn bộ phiên hiện tại sẽ bị thu hồi ngay lập tức.'
        }
        confirmLabel={
          pendingAction?.kind === 'role'
            ? 'Xác nhận đổi vai trò'
            : pendingAction?.nextActive
              ? 'Mở khóa'
              : 'Khóa tài khoản'
        }
        onConfirm={() => void handleConfirmAction()}
      />
    </div>
  );
}
