'use client';

import { useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  CreditCard,
  Plus,
  UsersRound,
  Wallet,
} from 'lucide-react';
import { PageHeader } from '@/components/common/page-header';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/states';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { CreateManualLessonDialog } from '@/features/schedule/components/lesson-dialogs';
import {
  formatHcmDateVi,
  toHcmDateYmd,
  toHcmTimeHm,
} from '@/features/schedule/components/lesson-status-badge';
import { useConfirmLessonMutation } from '@/features/sessions/queries/useSessionsQuery';
import { useRemindersQuery } from '@/features/settings/queries/useSettingsQuery';
import { formatVnd } from '@/features/students/components/student-status-badge';
import { useProfile } from '@/features/users/queries/useProfileQuery';
import { AdminDashboardView } from './admin-dashboard-view';
import {
  useDashboardFinanceQuery,
  useDashboardTasksQuery,
  useDashboardTeachingQuery,
} from '../queries/useDashboardQuery';

export function DashboardView() {
  const queryClient = useQueryClient();
  const { data: user } = useProfile();
  const [monthYm, setMonthYm] = useState(() =>
    toHcmDateYmd(new Date()).slice(0, 7),
  );
  const [createLessonOpen, setCreateLessonOpen] = useState(false);

  const isAdmin = user?.role === 'admin';
  const isTutor = user?.role === 'tutor';
  const teachingQuery = useDashboardTeachingQuery(monthYm, isTutor);
  const tasksQuery = useDashboardTasksQuery(isTutor);
  const financeQuery = useDashboardFinanceQuery(monthYm, isTutor);
  const remindersQuery = useRemindersQuery();
  const confirmMutation = useConfirmLessonMutation();

  if (isAdmin) {
    return <AdminDashboardView adminName={user?.full_name} />;
  }

  const lessonReminder = remindersQuery.data?.find(
    (r) => r.type === 'BEFORE_LESSON',
  );
  const remindMinutes = lessonReminder?.offset_minutes ?? 15;

  function handleQuickConfirm(
    lessonId: string,
    rowVersion: number,
    status: 'TAUGHT' | 'ABSENT',
  ) {
    confirmMutation.mutate(
      { lessonId, payload: { status, row_version: rowVersion } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['dashboard'] });
        },
      },
    );
  }

  if (user && !isTutor) {
    return (
      <div className="space-y-5">
        <PageHeader
          eyebrow="SỔ TAY QUẢN TRỊ"
          title={`Chào ${user.full_name}!`}
          description="Quản lý tài khoản gia sư và vận hành hệ thống Ngọc Linh."
        />
        <Card tone="yellow" className="p-5">
          <p className="text-sm font-semibold">
            Bạn đang đăng nhập với quyền Quản trị viên. Mở mục Tài khoản ở thanh bên để quản lý danh sách tài khoản gia sư.
          </p>
          <div className="mt-4">
            <Link href="/admin/users" className={buttonVariants()}>
              Quản lý tài khoản
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  const teaching = teachingQuery.data;
  const tasks = tasksQuery.data;
  const finance = financeQuery.data;
  const isLoading =
    teachingQuery.isLoading || tasksQuery.isLoading || financeQuery.isLoading;
  const isError =
    teachingQuery.isError || tasksQuery.isError || financeQuery.isError;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="WEBSITE LINH / SỔ GIẢNG DẠY"
        title="Tổng quan"
        description="Nắm nhanh lịch dạy, học phí và các việc cần xử lý."
      />

      <div className="flex flex-wrap items-center gap-3">
        <span className="border-2 border-border bg-primary px-3 py-1 text-sm font-extrabold text-[#2d2540] shadow-[3px_3px_0_var(--pink)] -rotate-1">
          Chào {user?.full_name || 'Cô Linh'}! ✦
        </span>
        <div className="ml-auto flex flex-wrap items-center gap-2.5">
          <label className="text-xs font-semibold text-muted-foreground">
            Kỳ theo dõi
          </label>
          <Input
            type="month"
            value={monthYm}
            onChange={(e) => {
              if (e.target.value) setMonthYm(e.target.value);
            }}
            className="h-9 w-[155px] bg-white px-2.5 py-1.5 text-xs"
          />
          <Button
            type="button"
            size="sm"
            onClick={() => setCreateLessonOpen(true)}
          >
            <Plus className="size-4" aria-hidden="true" />
            Thêm buổi học
          </Button>
        </div>
      </div>

      {isLoading ? (
        <LoadingState label="Đang tải tổng quan..." />
      ) : isError ? (
        <ErrorState
          message="Không thể tải dữ liệu tổng quan."
          onRetry={() => {
            teachingQuery.refetch();
            tasksQuery.refetch();
            financeQuery.refetch();
          }}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 lg:grid-cols-4">
            <div className="border-2 border-border bg-white p-4 shadow-[6px_6px_0_var(--pink)] -rotate-[0.8deg]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-muted-foreground">
                  Học sinh đang học
                </span>
                <span className="inline-grid h-8 w-8 place-items-center rounded-full border-[1.5px] border-border bg-primary text-[#2d2540]">
                  <UsersRound className="size-4" aria-hidden="true" />
                </span>
              </div>
              <b className="mt-2.5 mb-1 block text-[clamp(22px,2.2vw,32px)] font-extrabold leading-tight tabular-nums">
                {teaching?.active_students ?? 0}
              </b>
              <small className="text-[11px] text-muted-foreground">
                Hồ sơ đang hoạt động
              </small>
            </div>

            <div className="border-2 border-border bg-white p-4 shadow-[6px_6px_0_var(--mint)]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-muted-foreground">
                  Buổi đã dạy
                </span>
                <span className="inline-grid h-8 w-8 place-items-center rounded-full border-[1.5px] border-border bg-mint text-[#2d2540]">
                  <CheckCircle2 className="size-4" aria-hidden="true" />
                </span>
              </div>
              <b className="mt-2.5 mb-1 block text-[clamp(22px,2.2vw,32px)] font-extrabold leading-tight tabular-nums">
                {teaching?.counts_by_status.TAUGHT ?? 0}
              </b>
              <small className="text-[11px] text-muted-foreground">
                {teaching?.counts_by_status.PENDING ?? 0} buổi chưa xác nhận
              </small>
            </div>

            <div className="border-2 border-border bg-white p-4 shadow-[6px_6px_0_var(--primary)] rotate-[0.8deg]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-muted-foreground">
                  Học phí kỳ này
                </span>
                <span className="inline-grid h-8 w-8 place-items-center rounded-full border-[1.5px] border-border bg-pink text-[#2d2540]">
                  <Wallet className="size-4" aria-hidden="true" />
                </span>
              </div>
              <b className="mt-2.5 mb-1 block text-[clamp(22px,2.2vw,32px)] font-extrabold leading-tight tabular-nums">
                {formatVnd(finance?.expected_total ?? 0)}
              </b>
              <small className="text-[11px] text-muted-foreground">
                Đã chốt: {formatVnd(finance?.finalized_total ?? 0)}
              </small>
            </div>

            <div className="border-2 border-border bg-white p-4 shadow-[6px_6px_0_var(--pink)]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-muted-foreground">
                  Tổng công nợ
                </span>
                <span className="inline-grid h-8 w-8 place-items-center rounded-full border-[1.5px] border-border bg-card text-[#2d2540]">
                  <CreditCard className="size-4" aria-hidden="true" />
                </span>
              </div>
              <b className="mt-2.5 mb-1 block text-[clamp(22px,2.2vw,32px)] font-extrabold leading-tight tabular-nums">
                {formatVnd(finance?.outstanding_balance ?? 0)}
              </b>
              <small className="text-[11px] text-muted-foreground">
                {finance?.unpaid_statements_count ?? 0} khoản còn phải thu
              </small>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/students"
              className={buttonVariants({ variant: 'secondary', size: 'sm' })}
            >
              <Plus className="size-3.5" aria-hidden="true" />
              Thêm học sinh
            </Link>
            <Link
              href="/sessions"
              className={buttonVariants({ variant: 'secondary', size: 'sm' })}
            >
              <CheckCircle2 className="size-3.5" aria-hidden="true" />
              Xác nhận buổi học
            </Link>
            <Link
              href="/tuition"
              className={buttonVariants({ variant: 'secondary', size: 'sm' })}
            >
              <Wallet className="size-3.5" aria-hidden="true" />
              Xem bảng học phí
            </Link>
            <Link
              href="/payments"
              className={buttonVariants({ variant: 'secondary', size: 'sm' })}
            >
              <CreditCard className="size-3.5" aria-hidden="true" />
              Ghi nhận thanh toán
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.45fr_1fr] lg:items-start">
            <div className="space-y-6">
              <Card tone="mint" className="p-[18px]">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h2 className="text-[19px] font-extrabold">
                    Lịch dạy sắp tới
                  </h2>
                  <Link
                    href="/schedule"
                    className={buttonVariants({
                      variant: 'secondary',
                      size: 'sm',
                    })}
                  >
                    Xem lịch
                  </Link>
                </div>
                {!tasks?.upcoming_lessons.length ? (
                  <EmptyState
                    framed={false}
                    title="Chưa có lịch dạy sắp tới"
                    description="Không có buổi học Chờ dạy nào trong 14 ngày tới."
                  />
                ) : (
                  <div className="divide-y-[1.5px] divide-dashed divide-border/25">
                    {tasks.upcoming_lessons.map((l) => (
                      <div
                        key={l.id}
                        className="flex flex-wrap items-center gap-3 py-3"
                      >
                        <div className="min-w-[94px] text-xs font-bold">
                          {toHcmTimeHm(l.start_at)}–{toHcmTimeHm(l.end_at)}
                          <small className="block font-normal text-muted-foreground">
                            {formatHcmDateVi(l.start_at)}
                          </small>
                        </div>
                        <div className="min-w-0 flex-1">
                          <b className="block truncate text-sm font-extrabold">
                            {l.student_name}
                          </b>
                          <small className="block text-[11px] text-muted-foreground tabular-nums">
                            {formatVnd(l.applied_fee)}
                          </small>
                        </div>
                        <Link
                          href="/schedule"
                          className={buttonVariants({
                            variant: 'secondary',
                            size: 'sm',
                          })}
                        >
                          Chi tiết
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              <Card className="p-[18px]">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h2 className="text-[19px] font-extrabold">
                    Buổi học chờ xác nhận
                  </h2>
                  <Link
                    href="/sessions"
                    className={buttonVariants({
                      variant: 'secondary',
                      size: 'sm',
                    })}
                  >
                    Xem tất cả
                  </Link>
                </div>
                {!tasks?.pending_confirmation_lessons?.length ? (
                  <EmptyState
                    framed={false}
                    title="Không có buổi quá giờ chưa xác nhận"
                    description="Tất cả các buổi đã qua giờ đều đã được cập nhật."
                  />
                ) : (
                  <div className="divide-y-[1.5px] divide-dashed divide-border/25">
                    {tasks.pending_confirmation_lessons.slice(0, 5).map((l) => (
                      <div
                        key={l.id}
                        className="flex flex-wrap items-center gap-2.5 py-3"
                      >
                        <div className="min-w-0 flex-1">
                          <b className="block truncate text-sm font-extrabold">
                            {l.student_name}
                          </b>
                          <small className="block text-[11px] text-muted-foreground">
                            {formatHcmDateVi(l.start_at)} ·{' '}
                            {toHcmTimeHm(l.start_at)}–{toHcmTimeHm(l.end_at)}
                          </small>
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          className="bg-mint hover:bg-mint/90"
                          disabled={confirmMutation.isPending}
                          onClick={() =>
                            handleQuickConfirm(l.id, l.row_version, 'TAUGHT')
                          }
                        >
                          <Check className="size-3.5" aria-hidden="true" />
                          Đã dạy
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="pink"
                          disabled={confirmMutation.isPending}
                          onClick={() =>
                            handleQuickConfirm(l.id, l.row_version, 'ABSENT')
                          }
                        >
                          Nghỉ
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>

            <div className="space-y-6">
              <div className="grid gap-4 font-hand text-[20px] leading-[1.2] text-[#2d2540]">
                <div className="border-2 border-border bg-primary px-[18px] py-3.5 shadow-[5px_5px_0_var(--mint)] -rotate-[1.5deg]">
                  Còn {tasks?.pending_confirmation_count ?? 0} buổi cần xác
                  nhận.
                  <br />
                  <Link
                    href="/sessions"
                    className="font-sans text-xs font-extrabold underline underline-offset-4"
                  >
                    Kiểm tra sổ buổi học →
                  </Link>
                </div>

                <div className="border-2 border-border bg-pink px-[18px] py-3.5 shadow-[5px_5px_0_var(--mint)] rotate-[1.2deg]">
                  {tasks?.overdue_debts_count ?? 0} khoản học phí quá hạn.
                  <br />
                  <Link
                    href="/payments"
                    className="font-sans text-xs font-extrabold underline underline-offset-4"
                  >
                    Đối chiếu công nợ →
                  </Link>
                </div>

                <div className="border-2 border-border bg-white px-[18px] py-3.5 shadow-[5px_5px_0_var(--pink)] -rotate-[0.8deg]">
                  Nhắc lịch trước {remindMinutes} phút. Đừng quên kiểm tra lịch
                  ngày mai nhé!
                </div>
              </div>

              <Card tone="mint" className="p-[18px]">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <h2 className="text-[19px] font-extrabold">
                    Tình hình tài chính
                  </h2>
                  <Link
                    href="/reports"
                    className={buttonVariants({
                      variant: 'secondary',
                      size: 'sm',
                    })}
                  >
                    Báo cáo
                  </Link>
                </div>

                <div className="divide-y-[1.5px] divide-dashed divide-border/25 text-sm">
                  <div className="flex items-center justify-between gap-3 py-3">
                    <span className="text-muted-foreground">
                      Học phí dự kiến / đã chốt kỳ {monthYm}
                    </span>
                    <b className="shrink-0 font-extrabold tabular-nums">
                      {formatVnd(finance?.expected_total ?? 0)}
                    </b>
                  </div>

                  <div className="flex items-center justify-between gap-3 py-3">
                    <span className="text-muted-foreground">
                      Thực thu trong kỳ
                    </span>
                    <b className="shrink-0 font-extrabold tabular-nums">
                      {formatVnd(finance?.received_total ?? 0)}
                    </b>
                  </div>

                  <div className="flex items-center justify-between gap-3 py-3">
                    <span className="text-muted-foreground">
                      Công nợ tất cả kỳ
                    </span>
                    <b className="shrink-0 font-extrabold text-[#b9384d] tabular-nums">
                      {formatVnd(finance?.outstanding_balance ?? 0)}
                    </b>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </>
      )}

      <CreateManualLessonDialog
        open={createLessonOpen}
        onOpenChange={setCreateLessonOpen}
      />
    </div>
  );
}
