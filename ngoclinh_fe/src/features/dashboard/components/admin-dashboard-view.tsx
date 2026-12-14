'use client';

import Link from 'next/link';
import {
  ArrowRight,
  BookOpenCheck,
  Megaphone,
  MessageSquareHeart,
  ScrollText,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { PageHeader } from '@/components/common/page-header';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/states';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  getActionLabel,
  getActionTone,
  getModuleLabel,
} from '@/features/audit/utils/audit.utils';
import type {
  AuditAction,
  AuditModuleName,
} from '@/features/audit/types/audit.types';
import {
  formatHcmDateVi,
  toHcmTimeHm,
} from '@/features/schedule/components/lesson-status-badge';
import { cn } from '@/lib/utils';
import { useDashboardAdminQuery } from '../queries/useDashboardQuery';

export function AdminDashboardView({
  adminName,
}: {
  adminName?: string;
}) {
  const adminQuery = useDashboardAdminQuery(true);
  const data = adminQuery.data;

  const pageHeader = (
    <PageHeader
      eyebrow="ADMIN MÈO BÉO / SỔ QUẢN TRỊ"
      title="Tổng quan"
      description="Nắm nhanh tài khoản, hỗ trợ gia sư, thông điệp phát sóng và nhật ký hệ thống."
    />
  );

  if (adminQuery.isPending) {
    return (
      <div className="space-y-5">
        {pageHeader}
        <LoadingState framed label="Đang tải tổng quan quản trị..." />
      </div>
    );
  }

  if (adminQuery.error || !data) {
    return (
      <div className="space-y-5">
        {pageHeader}
        <ErrorState
          message={
            adminQuery.error?.message ?? 'Không thể tải dữ liệu tổng quan admin.'
          }
          onRetry={() => void adminQuery.refetch()}
        />
      </div>
    );
  }

  const totalActiveBroadcasts =
    data.support.active_popups_count + data.support.active_minis_count;

  return (
    <div className="space-y-5">
      {pageHeader}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="border-2 border-border bg-primary px-3 py-1 text-sm font-extrabold text-[#2d2540] shadow-[3px_3px_0_var(--pink)] -rotate-1">
          Chào {adminName || 'Admin Mèo Béo'}! ✦
        </span>
        <span className="border-2 border-border bg-mint px-3 py-1 text-xs font-extrabold text-[#2d2540] shadow-[3px_3px_0_var(--pink)] rotate-1">
          Kỳ {data.month.split('-').reverse().join('/')}
        </span>
      </div>

      {/* Row 1: 4 Tilted Paper KPI Cards matching linh-admin */}
      <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 lg:grid-cols-4">
        <div className="border-2 border-border bg-white p-4 shadow-[6px_6px_0_var(--pink)] -rotate-[0.8deg]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-muted-foreground">
              Tài khoản hệ thống
            </span>
            <span className="inline-grid h-8 w-8 place-items-center rounded-full border-[1.5px] border-border bg-primary text-[#2d2540]">
              <ShieldCheck className="size-4" aria-hidden="true" />
            </span>
          </div>
          <b className="mt-2.5 mb-1 block text-[clamp(22px,2.2vw,32px)] font-extrabold leading-tight tabular-nums">
            {data.users.total}
          </b>
          <div className="flex items-center justify-between gap-2">
            <small className="text-[11px] text-muted-foreground">
              {data.users.tutors} gia sư ·{' '}
              <span className={data.users.locked > 0 ? 'font-bold text-destructive' : ''}>
                {data.users.locked} bị khóa
              </span>
            </small>
            <Link
              href="/admin/users"
              className="text-[11px] font-extrabold underline"
            >
              Mở
            </Link>
          </div>
        </div>

        <div className="border-2 border-border bg-white p-4 shadow-[6px_6px_0_var(--mint)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-muted-foreground">
              Hỗ trợ gia sư
            </span>
            <span className="inline-grid h-8 w-8 place-items-center rounded-full border-[1.5px] border-border bg-mint text-[#2d2540]">
              <MessageSquareHeart className="size-4" aria-hidden="true" />
            </span>
          </div>
          <b className="mt-2.5 mb-1 block text-[clamp(22px,2.2vw,32px)] font-extrabold leading-tight tabular-nums">
            {data.support.unread_chat_count}
          </b>
          <div className="flex items-center justify-between gap-2">
            <small className="text-[11px] text-muted-foreground">
              Tin nhắn chưa đọc
            </small>
            <Link href="/chat" className="text-[11px] font-extrabold underline">
              Trả lời
            </Link>
          </div>
        </div>

        <div className="border-2 border-border bg-white p-4 shadow-[6px_6px_0_var(--primary)] rotate-[0.8deg]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-muted-foreground">
              Thông điệp đang bật
            </span>
            <span className="inline-grid h-8 w-8 place-items-center rounded-full border-[1.5px] border-border bg-pink text-[#2d2540]">
              <Megaphone className="size-4" aria-hidden="true" />
            </span>
          </div>
          <b className="mt-2.5 mb-1 block text-[clamp(22px,2.2vw,32px)] font-extrabold leading-tight tabular-nums">
            {totalActiveBroadcasts}
          </b>
          <div className="flex items-center justify-between gap-2">
            <small className="text-[11px] text-muted-foreground">
              {data.support.active_popups_count} Popup ·{' '}
              {data.support.active_minis_count} Mini
            </small>
            <Link
              href="/admin/broadcast"
              className="text-[11px] font-extrabold underline"
            >
              Mở
            </Link>
          </div>
        </div>

        <div className="border-2 border-border bg-white p-4 shadow-[6px_6px_0_var(--pink)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-muted-foreground">
              Quy mô tháng này
            </span>
            <span className="inline-grid h-8 w-8 place-items-center rounded-full border-[1.5px] border-border bg-primary text-[#2d2540]">
              <BookOpenCheck className="size-4" aria-hidden="true" />
            </span>
          </div>
          <b className="mt-2.5 mb-1 block text-[clamp(22px,2.2vw,32px)] font-extrabold leading-tight tabular-nums">
            {data.platform.lessons_this_month}
          </b>
          <small className="text-[11px] text-muted-foreground">
            Buổi học ({data.platform.lessons_taught} đã dạy) ·{' '}
            {data.platform.total_students} học sinh
          </small>
        </div>
      </div>

      {/* Row 2: Quick Actions (Paper Card) + Recent Broadcasts */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <Card tone="yellow" className="p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-extrabold">Lối tắt quản trị</h2>
              <p className="text-xs text-muted-foreground">
                Thao tác nhanh các phân hệ quản trị hệ thống.
              </p>
            </div>
            <Badge tone="pink">ADMIN</Badge>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <Link
              href="/admin/users"
              className={cn(
                buttonVariants({ variant: 'secondary', size: 'sm' }),
                'justify-between bg-white',
              )}
            >
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="size-4" aria-hidden="true" />
                Tài khoản
              </span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/chat"
              className={cn(
                buttonVariants({ variant: 'secondary', size: 'sm' }),
                'justify-between bg-white',
              )}
            >
              <span className="inline-flex items-center gap-2">
                <MessageSquareHeart className="size-4" aria-hidden="true" />
                Hỗ trợ gia sư
              </span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/admin/broadcast"
              className={cn(
                buttonVariants({ variant: 'secondary', size: 'sm' }),
                'justify-between bg-white',
              )}
            >
              <span className="inline-flex items-center gap-2">
                <Megaphone className="size-4" aria-hidden="true" />
                Thông điệp Popup
              </span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/admin/mini-broadcast"
              className={cn(
                buttonVariants({ variant: 'secondary', size: 'sm' }),
                'justify-between bg-white',
              )}
            >
              <span className="inline-flex items-center gap-2">
                <Sparkles className="size-4" aria-hidden="true" />
                Thông điệp mini
              </span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
            <Link
              href="/admin/audit-logs"
              className={cn(
                buttonVariants({ variant: 'secondary', size: 'sm' }),
                'justify-between bg-white sm:col-span-2',
              )}
            >
              <span className="inline-flex items-center gap-2">
                <ScrollText className="size-4" aria-hidden="true" />
                Nhật ký thao tác (Audit Log)
              </span>
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        </Card>

        <Card tone="mint" className="p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-extrabold">Thông điệp gần đây</h2>
              <p className="text-xs text-muted-foreground">
                Theo dõi trạng thái phát và lượt gia sư đã xác nhận.
              </p>
            </div>
            <Link
              href="/admin/broadcast"
              className="text-xs font-extrabold underline"
            >
              Xem tất cả
            </Link>
          </div>

          {data.support.recent_broadcasts.length === 0 ? (
            <EmptyState
              framed={false}
              title="Chưa có thông điệp nào"
              description="Tạo thông điệp Popup hoặc Thông điệp mini để gửi tới gia sư."
            />
          ) : (
            <div className="space-y-2">
              {data.support.recent_broadcasts.map((b) => (
                <div
                  key={b.id}
                  className="flex flex-wrap items-center justify-between gap-2 border-2 border-border bg-white px-3 py-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge
                        tone={
                          b.display_style === 'MINI_MARQUEE' ? 'yellow' : 'mint'
                        }
                      >
                        {b.display_style === 'MINI_MARQUEE' ? 'Mini' : 'Popup'}
                      </Badge>
                      <Badge tone={b.is_active ? 'mint' : 'neutral'}>
                        {b.is_active ? 'Đang bật' : 'Đã tắt'}
                      </Badge>
                      <span className="truncate text-sm font-extrabold">
                        {b.title}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {formatHcmDateVi(b.created_at)} ·{' '}
                      {toHcmTimeHm(b.created_at)}
                    </p>
                  </div>
                  <span className="shrink-0 border-[1.5px] border-border bg-primary px-2 py-0.5 text-xs font-extrabold text-[#2d2540]">
                    {b.acknowledged_count}/{b.total_recipients} đã xem
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Row 3: Recent Users + Recent Audit Logs */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card className="p-5 shadow-[6px_6px_0_var(--pink)]">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold">Tài khoản mới nhất</h2>
            <Link
              href="/admin/users"
              className="text-xs font-extrabold underline"
            >
              Quản lý
            </Link>
          </div>
          {data.users.recent.length === 0 ? (
            <EmptyState
              framed={false}
              title="Chưa có tài khoản"
              description="Tạo tài khoản gia sư hoặc quản trị viên đầu tiên."
            />
          ) : (
            <div className="space-y-2">
              {data.users.recent.map((u) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between gap-3 border-2 border-border bg-white px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold">
                      {u.full_name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {u.login_email}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <Badge tone={u.role === 'admin' ? 'yellow' : 'mint'}>
                      {u.role === 'admin' ? 'Admin' : 'Gia sư'}
                    </Badge>
                    <Badge tone={u.is_active ? 'neutral' : 'pink'}>
                      {u.is_active ? 'Hoạt động' : 'Đã khóa'}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-5 shadow-[6px_6px_0_var(--mint)]">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-lg font-extrabold">Nhật ký hệ thống gần đây</h2>
            <Link
              href="/admin/audit-logs"
              className="text-xs font-extrabold underline"
            >
              Xem toàn bộ
            </Link>
          </div>
          {data.recent_audits.length === 0 ? (
            <EmptyState
              framed={false}
              title="Chưa có nhật ký"
              description="Các thao tác đăng nhập, sửa dữ liệu và phát thông điệp sẽ hiển thị tại đây."
            />
          ) : (
            <div className="space-y-2">
              {data.recent_audits.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start justify-between gap-2 border-2 border-border bg-white px-3 py-2"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge
                        tone={getActionTone(log.action as AuditAction)}
                      >
                        {getActionLabel(log.action as AuditAction)}
                      </Badge>
                      <span className="text-[11px] font-bold text-muted-foreground">
                        {getModuleLabel(log.module as AuditModuleName)}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs font-semibold text-foreground">
                      {log.summary}
                    </p>
                  </div>
                  <span className="shrink-0 text-[11px] font-semibold text-muted-foreground tabular-nums">
                    {toHcmTimeHm(log.created_at)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
