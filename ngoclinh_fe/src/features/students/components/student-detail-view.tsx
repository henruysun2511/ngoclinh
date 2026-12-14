'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowLeft, Coins, Pencil, RefreshCw } from 'lucide-react';
import { DataTable } from '@/components/common/data-table';
import { PageHeader } from '@/components/common/page-header';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/states';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  useStudentDetailQuery,
  useStudentFeeRatesQuery,
  useStudentStatusHistoryQuery,
} from '../queries/useStudentsQuery';
import {
  useLessonsQuery,
  useStudentRecurringSchedulesQuery,
} from '@/features/schedule/queries/useScheduleQuery';
import {
  LessonSourceBadge,
  LessonStatusBadge,
  formatHcmDateVi,
  formatWeekday,
  toHcmDateYmd,
  toHcmTimeHm,
} from '@/features/schedule/components/lesson-status-badge';
import {
  CreateManualLessonDialog,
  LessonDetailDialog,
} from '@/features/schedule/components/lesson-dialogs';
import { RecurringScheduleDialog } from '@/features/schedule/components/recurring-dialog';
import { useStudentDebtsQuery } from '@/features/payments/queries/usePaymentsQuery';
import { Badge } from '@/components/ui/badge';
import { StudentFeeDialog } from './student-fee-dialog';
import { StudentFormDialog } from './student-form-dialog';
import { StudentMonthlySheet } from './student-monthly-sheet';
import { StudentStatusDialog } from './student-status-dialog';
import { formatVnd, StudentStatusBadge } from './student-status-badge';

type DetailTab = 'status' | 'fees' | 'schedule' | 'monthly_sheet' | 'debts';

export function StudentDetailView({ studentId }: { studentId: string }) {
  const [tab, setTab] = useState<DetailTab>('status');
  const [editOpen, setEditOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [feeOpen, setFeeOpen] = useState(false);
  const [manualLessonOpen, setManualLessonOpen] = useState(false);
  const [recurringOpen, setRecurringOpen] = useState(false);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);

  const detailQuery = useStudentDetailQuery(studentId);
  const statusHistoryQuery = useStudentStatusHistoryQuery(studentId);
  const feeRatesQuery = useStudentFeeRatesQuery(studentId);
  const recurringQuery = useStudentRecurringSchedulesQuery(studentId, false);
  const debtsQuery = useStudentDebtsQuery(studentId);

  const fromDate = (() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return toHcmDateYmd(d);
  })();
  const toDate = (() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return toHcmDateYmd(d);
  })();

  const lessonsQuery = useLessonsQuery(
    {
      from: `${fromDate}T00:00:00+07:00`,
      to: `${toDate}T23:59:59+07:00`,
      student_id: studentId,
    },
    tab === 'schedule',
  );

  if (detailQuery.isPending) {
    return <LoadingState framed label="Đang tải hồ sơ học sinh..." />;
  }

  if (detailQuery.error || !detailQuery.data) {
    return (
      <ErrorState
        message={detailQuery.error?.message || 'Không tìm thấy học sinh.'}
        onRetry={() => void detailQuery.refetch()}
        action={
          <Link
            href="/students"
            className={buttonVariants({ variant: 'secondary' })}
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Quay lại danh sách
          </Link>
        }
      />
    );
  }

  const student = detailQuery.data;

  return (
    <div className="grid gap-6">
      <div>
        <Link
          href="/students"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-pink-strong underline underline-offset-4"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Danh sách học sinh
        </Link>
      </div>

      <PageHeader
        eyebrow="HỒ SƠ HỌC SINH"
        title={student.full_name}
        description={
          [student.class_name, student.subject].filter(Boolean).join(' · ') ||
          'Chi tiết hồ sơ, trạng thái và lịch sử học phí.'
        }
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setEditOpen(true)}>
              <Pencil className="size-4" aria-hidden="true" />
              Sửa hồ sơ
            </Button>
            <Button variant="secondary" onClick={() => setStatusOpen(true)}>
              <RefreshCw className="size-4" aria-hidden="true" />
              Đổi trạng thái
            </Button>
            <Button onClick={() => setFeeOpen(true)}>
              <Coins className="size-4" aria-hidden="true" />
              Mức phí
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <Card tone="yellow" className="p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold">Thông tin học tập</h2>
            {student.avatar_url && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={student.avatar_url}
                alt={`Ảnh đại diện ${student.full_name}`}
                className="size-12 shrink-0 rounded-full border-2 border-border object-cover shadow-[2px_2px_0_var(--pink)]"
              />
            )}
          </div>
          <div className="divide-y divide-dashed divide-border/25 text-[13px]">
            <div className="flex justify-between gap-3 py-2">
              <span className="text-muted-foreground">Trạng thái hiện tại</span>
              <StudentStatusBadge status={student.current_status} />
            </div>
            <div className="flex justify-between gap-3 py-2">
              <span className="text-muted-foreground">Mức phí hiện hành</span>
              <b>{formatVnd(student.current_fee_amount)}</b>
            </div>
            <div className="flex justify-between gap-3 py-2">
              <span className="text-muted-foreground">Lớp</span>
              <b>{student.class_name || '—'}</b>
            </div>
            <div className="flex justify-between gap-3 py-2">
              <span className="text-muted-foreground">Môn học</span>
              <b>{student.subject || '—'}</b>
            </div>
            <div className="flex justify-between gap-3 py-2">
              <span className="text-muted-foreground">Ngày bắt đầu</span>
              <b>{student.start_date || '—'}</b>
            </div>
          </div>
        </Card>

        <Card tone="mint" className="p-5">
          <h2 className="mb-3 text-lg font-extrabold">Liên hệ & ghi chú</h2>
          <div className="divide-y divide-dashed divide-border/25 text-[13px]">
            <div className="flex justify-between gap-3 py-2">
              <span className="text-muted-foreground">Phụ huynh</span>
              <b>{student.guardian_name || '—'}</b>
            </div>
            <div className="flex justify-between gap-3 py-2">
              <span className="text-muted-foreground">ĐT phụ huynh</span>
              <b>{student.guardian_phone || '—'}</b>
            </div>
            <div className="flex justify-between gap-3 py-2">
              <span className="text-muted-foreground">Email phụ huynh</span>
              <b className="break-all">{student.guardian_email || '—'}</b>
            </div>
            <div className="flex justify-between gap-3 py-2">
              <span className="text-muted-foreground">ĐT / Email học sinh</span>
              <b className="text-right break-all">
                {[student.student_phone, student.student_email]
                  .filter(Boolean)
                  .join(' · ') || '—'}
              </b>
            </div>
            <div className="py-2">
              <span className="block text-muted-foreground">Ghi chú</span>
              <p className="mt-1 whitespace-pre-wrap font-medium">
                {student.notes || 'Không có ghi chú.'}
              </p>
            </div>
          </div>
        </Card>
      </div>

      <div>
        <div className="mb-4 flex flex-wrap gap-0" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'status'}
            onClick={() => setTab('status')}
            className={
              tab === 'status'
                ? 'z-[1] -mr-[2px] border-2 border-border bg-primary px-4 py-2 text-xs font-bold text-[#2d2540] shadow-[3px_3px_0_var(--border)]'
                : '-mr-[2px] border-2 border-border bg-card px-4 py-2 text-xs font-bold text-foreground'
            }
          >
            Lịch sử trạng thái
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'fees'}
            onClick={() => setTab('fees')}
            className={
              tab === 'fees'
                ? 'z-[1] -mr-[2px] border-2 border-border bg-primary px-4 py-2 text-xs font-bold text-[#2d2540] shadow-[3px_3px_0_var(--border)]'
                : '-mr-[2px] border-2 border-border bg-card px-4 py-2 text-xs font-bold text-foreground'
            }
          >
            Lịch sử mức phí
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'schedule'}
            onClick={() => setTab('schedule')}
            className={
              tab === 'schedule'
                ? 'z-[1] -mr-[2px] border-2 border-border bg-primary px-4 py-2 text-xs font-bold text-[#2d2540] shadow-[3px_3px_0_var(--border)]'
                : '-mr-[2px] border-2 border-border bg-card px-4 py-2 text-xs font-bold text-foreground'
            }
          >
            Lịch học
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'monthly_sheet'}
            onClick={() => setTab('monthly_sheet')}
            className={
              tab === 'monthly_sheet'
                ? 'z-[1] -mr-[2px] border-2 border-border bg-primary px-4 py-2 text-xs font-bold text-[#2d2540] shadow-[3px_3px_0_var(--border)]'
                : '-mr-[2px] border-2 border-border bg-card px-4 py-2 text-xs font-bold text-foreground'
            }
          >
            Bảng theo dõi tháng
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'debts'}
            onClick={() => setTab('debts')}
            className={
              tab === 'debts'
                ? 'z-[1] border-2 border-border bg-primary px-4 py-2 text-xs font-bold text-[#2d2540] shadow-[3px_3px_0_var(--border)]'
                : 'border-2 border-border bg-card px-4 py-2 text-xs font-bold text-foreground'
            }
          >
            Công nợ
          </button>
        </div>

        {tab === 'status' ? (
          <DataTable
            caption="Lịch sử trạng thái học sinh"
            loading={statusHistoryQuery.isPending}
            rows={statusHistoryQuery.data?.items ?? []}
            rowKey={(row) => row.id}
            columns={[
              {
                key: 'effective_from',
                header: 'Ngày hiệu lực',
                render: (row) => (
                  <span className="font-bold">{row.effective_from}</span>
                ),
              },
              {
                key: 'status',
                header: 'Trạng thái',
                render: (row) => <StudentStatusBadge status={row.status} />,
              },
              {
                key: 'reason',
                header: 'Lý do',
                render: (row) => row.reason || '—',
              },
            ]}
            emptyState={
              <EmptyState
                framed={false}
                title="Chưa có lịch sử trạng thái"
                description="Các lần thay đổi trạng thái sẽ được ghi nhận tại đây."
              />
            }
          />
        ) : tab === 'fees' ? (
          <DataTable
            caption="Lịch sử mức học phí"
            loading={feeRatesQuery.isPending}
            rows={feeRatesQuery.data?.items ?? []}
            rowKey={(row) => row.id}
            columns={[
              {
                key: 'amount',
                header: 'Mức phí / buổi',
                render: (row) => (
                  <span className="font-bold tabular-nums">
                    {formatVnd(row.amount)}
                  </span>
                ),
              },
              {
                key: 'valid_from',
                header: 'Hiệu lực từ',
                render: (row) => row.valid_from,
              },
              {
                key: 'valid_to',
                header: 'Đến trước ngày',
                render: (row) => row.valid_to || 'Hiện tại',
              },
              {
                key: 'reason',
                header: 'Lý do',
                render: (row) => row.reason || '—',
              },
            ]}
            emptyState={
              <EmptyState
                framed={false}
                title="Chưa thiết lập mức phí"
                description="Bấm nút Mức phí để thiết lập mức học phí mỗi buổi cho học sinh."
              />
            }
          />
        ) : tab === 'schedule' ? (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold">Lịch cố định đang áp dụng</h3>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => setRecurringOpen(true)}
                >
                  + Lịch cố định
                </Button>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setManualLessonOpen(true)}
                >
                  + Buổi phát sinh
                </Button>
              </div>
            </div>

            <DataTable
              caption="Lịch cố định của học sinh"
              loading={recurringQuery.isPending}
              rows={recurringQuery.data ?? []}
              rowKey={(row) => row.id}
              columns={[
                {
                  key: 'weekday',
                  header: 'Thứ',
                  render: (row) => (
                    <span className="font-bold">{formatWeekday(row.weekday)}</span>
                  ),
                },
                {
                  key: 'time',
                  header: 'Khung giờ',
                  render: (row) =>
                    `${row.start_time.slice(0, 5)} – ${row.end_time.slice(0, 5)}`,
                },
                {
                  key: 'valid_from',
                  header: 'Hiệu lực từ',
                  render: (row) => row.valid_from,
                },
                {
                  key: 'notes',
                  header: 'Ghi chú',
                  render: (row) => row.notes || '—',
                },
              ]}
              emptyState={
                <EmptyState
                  framed={false}
                  title="Chưa có lịch cố định"
                  description="Thêm lịch cố định để tự động sinh buổi học cho học sinh."
                />
              }
            />

            <div>
              <h3 className="mb-2 text-sm font-extrabold">
                Các buổi học gần đây (±30 ngày)
              </h3>
              <DataTable
                caption="Danh sách buổi học của học sinh"
                loading={lessonsQuery.isPending}
                rows={lessonsQuery.data ?? []}
                rowKey={(row) => row.id}
                columns={[
                  {
                    key: 'date',
                    header: 'Ngày học',
                    render: (row) => (
                      <button
                        type="button"
                        onClick={() => setSelectedLessonId(row.id)}
                        className="font-bold underline underline-offset-4 cursor-pointer"
                      >
                        {formatHcmDateVi(row.start_at)}
                      </button>
                    ),
                  },
                  {
                    key: 'time',
                    header: 'Khung giờ',
                    render: (row) =>
                      `${toHcmTimeHm(row.start_at)} – ${toHcmTimeHm(row.end_at)}`,
                  },
                  {
                    key: 'source',
                    header: 'Nguồn',
                    render: (row) => <LessonSourceBadge source={row.source} />,
                  },
                  {
                    key: 'status',
                    header: 'Trạng thái',
                    render: (row) => <LessonStatusBadge status={row.status} />,
                  },
                  {
                    key: 'fee',
                    header: 'Học phí',
                    render: (row) => (
                      <span className="font-bold tabular-nums">
                        {formatVnd(row.applied_fee)}
                      </span>
                    ),
                  },
                ]}
                emptyState={
                  <EmptyState
                    framed={false}
                    title="Chưa có buổi học"
                    description="Chưa có buổi học nào trong khoảng ±30 ngày."
                  />
                }
              />
            </div>
          </div>
        ) : tab === 'monthly_sheet' ? (
          <StudentMonthlySheet
            studentId={studentId}
            guardianEmail={student.guardian_email}
          />
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-2 border-border bg-white p-4">
              <div>
                <div className="text-[11px] font-bold uppercase text-muted-foreground">
                  Tổng dư nợ hiện tại
                </div>
                <div className="text-2xl font-extrabold tabular-nums">
                  {formatVnd(debtsQuery.data?.total_balance ?? 0)}
                </div>
              </div>
              <Link
                href="/payments"
                className={buttonVariants({ variant: 'secondary', size: 'sm' })}
              >
                Mở trang Thanh toán
              </Link>
            </div>

            <DataTable
              caption="Công nợ theo kỳ đã chốt"
              loading={debtsQuery.isPending}
              rows={debtsQuery.data?.items ?? []}
              rowKey={(row) => row.statement_id}
              columns={[
                {
                  key: 'period',
                  header: 'Kỳ học phí',
                  render: (row) => (
                    <span className="font-bold">Kỳ {row.period_label}</span>
                  ),
                },
                {
                  key: 'total_due',
                  header: 'Phải thu',
                  render: (row) => formatVnd(row.total_due),
                },
                {
                  key: 'paid',
                  header: 'Đã thu',
                  render: (row) => formatVnd(row.paid_amount),
                },
                {
                  key: 'balance',
                  header: 'Còn nợ',
                  render: (row) => (
                    <span className="font-extrabold tabular-nums">
                      {formatVnd(row.balance)}
                    </span>
                  ),
                },
                {
                  key: 'status',
                  header: 'Trạng thái',
                  render: (row) => (
                    <Badge
                      tone={
                        row.payment_status === 'PAID'
                          ? 'mint'
                          : row.is_overdue
                            ? 'pink'
                            : 'yellow'
                      }
                    >
                      {row.payment_status === 'PAID'
                        ? 'Đã thu đủ'
                        : row.is_overdue
                          ? 'Quá hạn'
                          : row.payment_status === 'PARTIAL'
                            ? 'Thu một phần'
                            : 'Chưa thu'}
                    </Badge>
                  ),
                },
              ]}
              emptyState={
                <EmptyState
                  framed={false}
                  title="Không có công nợ"
                  description="Học sinh này chưa có bảng học phí đã chốt nào."
                />
              }
            />
          </div>
        )}
      </div>

      <StudentFormDialog
        key={`edit-${student.id}-${student.row_version}`}
        open={editOpen}
        onOpenChange={setEditOpen}
        student={student}
      />

      <StudentStatusDialog
        key={`status-${student.id}-${student.row_version}`}
        open={statusOpen}
        onOpenChange={setStatusOpen}
        student={student}
      />

      <StudentFeeDialog
        key={`fee-${student.id}-${student.row_version}`}
        open={feeOpen}
        onOpenChange={setFeeOpen}
        student={student}
      />

      <CreateManualLessonDialog
        open={manualLessonOpen}
        onOpenChange={setManualLessonOpen}
        defaultStudentId={student.id}
      />

      <RecurringScheduleDialog
        open={recurringOpen}
        onOpenChange={setRecurringOpen}
        defaultStudentId={student.id}
      />

      <LessonDetailDialog
        lessonId={selectedLessonId}
        onClose={() => setSelectedLessonId(null)}
      />
    </div>
  );
}
