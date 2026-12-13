'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  RefreshCw,
  Wallet,
} from 'lucide-react';
import { DataTable } from '@/components/common/data-table';
import { PageHeader } from '@/components/common/page-header';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/states';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { SelectDropdown } from '@/components/ui/select';
import { formatVnd } from '@/features/students/components/student-status-badge';
import { useStudentsQuery } from '@/features/students/queries/useStudentsQuery';
import {
  useBillingPeriodsQuery,
  useTuitionStatementsQuery,
  useTuitionSummaryQuery,
} from '../queries/useTuitionQuery';
import type { TuitionSummaryItem, TuitionSummaryStatus } from '../types/tuition.types';
import { TuitionAdjustmentDialog, TuitionPreviewDialog } from './tuition-dialogs';

import {
  STATUS_OPTIONS,
  type TuitionTab,
} from '../constant/tuition.constant';

function TuitionStatusBadge({ status }: { status: TuitionSummaryStatus }) {
  if (status === 'FINALIZED') return <Badge tone="mint">Đã chốt</Badge>;
  if (status === 'DRAFT') return <Badge tone="yellow">Bản nháp</Badge>;
  return <Badge tone="neutral">Dự kiến</Badge>;
}

export function TuitionView() {
  const [tab, setTab] = useState<TuitionTab>('summary');
  const [selectedPeriodId, setSelectedPeriodId] = useState<string>('');
  const [studentFilter, setStudentFilter] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [previewTarget, setPreviewTarget] = useState<TuitionSummaryItem | null>(
    null,
  );
  const [adjustTarget, setAdjustTarget] = useState<TuitionSummaryItem | null>(
    null,
  );

  const periodsQuery = useBillingPeriodsQuery();
  const { data: students } = useStudentsQuery({ page: 1, page_size: 100 });

  const activePeriodId = useMemo(() => {
    if (selectedPeriodId) return selectedPeriodId;
    const list = periodsQuery.data ?? [];
    if (!list.length) return '';
    const nowLabel = new Date()
      .toLocaleDateString('en-CA', {
        timeZone: 'Asia/Ho_Chi_Minh',
      })
      .slice(0, 7);
    return list.find((p) => p.label === nowLabel)?.id ?? list[0].id;
  }, [selectedPeriodId, periodsQuery.data]);

  const activePeriodLabel = useMemo(() => {
    return (
      periodsQuery.data?.find((p) => p.id === activePeriodId)?.label ?? ''
    );
  }, [periodsQuery.data, activePeriodId]);

  const summaryQuery = useTuitionSummaryQuery({
    period_id: activePeriodId,
    student_id: studentFilter || undefined,
    status: (statusFilter || undefined) as TuitionSummaryStatus | undefined,
    page: 1,
    page_size: 100,
  });

  const historyQuery = useTuitionStatementsQuery({
    status: 'FINALIZED',
    student_id: studentFilter || undefined,
    page: 1,
    page_size: 50,
  });

  const stats = useMemo(() => {
    const items = summaryQuery.data?.items ?? [];
    let totalIncurred = 0;
    let totalFinalized = 0;
    let unclosedCount = 0;
    let pendingLessons = 0;
    for (const item of items) {
      totalIncurred += item.total_due;
      if (item.status === 'FINALIZED') {
        totalFinalized += item.total_due;
      } else if (item.taught_count > 0 || item.adjustment_total !== 0) {
        unclosedCount += 1;
      }
      pendingLessons += item.pending_count;
    }
    return { totalIncurred, totalFinalized, unclosedCount, pendingLessons };
  }, [summaryQuery.data]);

  const periodOptions = useMemo(
    () =>
      (periodsQuery.data ?? []).map((p) => ({
        value: p.id,
        label: `Kỳ ${p.label} (${p.period_start} → ${p.period_end})`,
      })),
    [periodsQuery.data],
  );

  const studentOptions = useMemo(
    () => [
      { value: '', label: 'Tất cả học sinh' },
      ...(students?.items ?? []).map((s) => ({
        value: s.id,
        label: s.full_name,
      })),
    ],
    [students],
  );

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="QUẢN LÝ HỌC PHÍ"
        title="Học phí"
        description="Tổng hợp, xem trước và chốt học phí theo từng kỳ."
      />

      <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 lg:grid-cols-4">
        <div className="border-2 border-border bg-white p-4 shadow-[6px_6px_0_var(--pink)] -rotate-[0.8deg]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-muted-foreground">
              Học phí phát sinh
            </span>
            <span className="inline-grid h-8 w-8 place-items-center rounded-full border-[1.5px] border-border bg-primary text-[#2d2540]">
              <Wallet className="size-4" aria-hidden="true" />
            </span>
          </div>
          <b className="mt-2 mb-1 block text-2xl font-extrabold tabular-nums">
            {formatVnd(stats.totalIncurred)}
          </b>
          <small className="text-[11px] text-muted-foreground">
            {activePeriodLabel ? `Kỳ ${activePeriodLabel}` : 'Kỳ hiện hành'}
          </small>
        </div>

        <div className="border-2 border-border bg-white p-4 shadow-[6px_6px_0_var(--mint)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-muted-foreground">
              Đã chốt
            </span>
            <span className="inline-grid h-8 w-8 place-items-center rounded-full border-[1.5px] border-border bg-mint text-[#2d2540]">
              <CheckCircle2 className="size-4" aria-hidden="true" />
            </span>
          </div>
          <b className="mt-2 mb-1 block text-2xl font-extrabold tabular-nums">
            {formatVnd(stats.totalFinalized)}
          </b>
          <small className="text-[11px] text-muted-foreground">
            Khoản phải thu xác định
          </small>
        </div>

        <div className="border-2 border-border bg-white p-4 shadow-[6px_6px_0_var(--primary)] rotate-[0.8deg]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-muted-foreground">
              Chưa chốt
            </span>
            <span className="inline-grid h-8 w-8 place-items-center rounded-full border-[1.5px] border-border bg-pink text-[#2d2540]">
              <Clock className="size-4" aria-hidden="true" />
            </span>
          </div>
          <b className="mt-2 mb-1 block text-3xl font-extrabold tabular-nums">
            {stats.unclosedCount}
          </b>
          <small className="text-[11px] text-muted-foreground">
            Bảng cần kiểm tra
          </small>
        </div>

        <div className="border-2 border-border bg-white p-4 shadow-[6px_6px_0_var(--pink)]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-muted-foreground">
              Buổi chưa xác nhận
            </span>
            <span className="inline-grid h-8 w-8 place-items-center rounded-full border-[1.5px] border-border bg-card text-[#2d2540]">
              <AlertTriangle className="size-4" aria-hidden="true" />
            </span>
          </div>
          <b className="mt-2 mb-1 block text-3xl font-extrabold tabular-nums">
            {stats.pendingLessons}
          </b>
          <small className="text-[11px] text-muted-foreground">
            Cần xử lý trước chốt
          </small>
        </div>
      </div>

      <div className="mt-3 mb-5 flex flex-wrap gap-0" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'summary'}
          onClick={() => setTab('summary')}
          className={
            tab === 'summary'
              ? 'z-[1] -mr-[2px] border-2 border-border bg-primary px-4 py-2 text-xs font-bold text-[#2d2540] shadow-[3px_3px_0_var(--border)] cursor-pointer'
              : '-mr-[2px] border-2 border-border bg-card px-4 py-2 text-xs font-bold text-foreground cursor-pointer'
          }
        >
          Tổng hợp theo tháng
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'history'}
          onClick={() => setTab('history')}
          className={
            tab === 'history'
              ? 'z-[1] border-2 border-border bg-primary px-4 py-2 text-xs font-bold text-[#2d2540] shadow-[3px_3px_0_var(--border)] cursor-pointer'
              : 'border-2 border-border bg-card px-4 py-2 text-xs font-bold text-foreground cursor-pointer'
          }
        >
          Lịch sử đã chốt
        </button>
      </div>

      {tab === 'summary' ? (
        <div>
          <div className="my-4 flex flex-wrap items-center gap-2.5">
            <div className="w-[260px]">
              <SelectDropdown
                value={activePeriodId}
                onChange={setSelectedPeriodId}
                options={periodOptions}
                placeholder="Chọn kỳ học phí"
              />
            </div>
            <div className="w-[185px]">
              <SelectDropdown
                value={studentFilter}
                onChange={setStudentFilter}
                options={studentOptions}
                placeholder="Tất cả học sinh"
              />
            </div>
            <div className="w-[165px]">
              <SelectDropdown
                value={statusFilter}
                onChange={setStatusFilter}
                options={STATUS_OPTIONS}
                placeholder="Trạng thái"
              />
            </div>
            <div className="ml-auto">
              <Button
                type="button"
                size="sm"
                variant="secondary"
                className="bg-mint text-[#2d2540] hover:bg-mint/90"
                onClick={() => void summaryQuery.refetch()}
              >
                <RefreshCw className="size-3.5" aria-hidden="true" />
                Tổng hợp lại
              </Button>
            </div>
          </div>

          {periodsQuery.isLoading || summaryQuery.isLoading ? (
            <LoadingState label="Đang tổng hợp học phí..." />
          ) : summaryQuery.isError ? (
            <ErrorState
              message="Không thể tải tổng hợp học phí."
              onRetry={() => summaryQuery.refetch()}
            />
          ) : (
            <DataTable
              caption="Tổng hợp học phí theo kỳ"
              rows={summaryQuery.data?.items ?? []}
              rowKey={(row) => `${row.student_id}-${row.period_id}`}
              columns={[
                {
                  key: 'student',
                  header: 'Học sinh / kỳ',
                  render: (row) => (
                    <div>
                      <span className="font-bold">{row.student_name}</span>
                      <small className="block text-[11px] text-muted-foreground">
                        Kỳ {row.period_label}
                      </small>
                    </div>
                  ),
                },
                {
                  key: 'sessions',
                  header: 'Đã dạy / nghỉ',
                  render: (row) => (
                    <div>
                      <span className="text-xs font-semibold">
                        {row.taught_count} / {row.absent_count}
                      </span>
                      {row.pending_count > 0 && (
                        <small className="block text-[11px] font-semibold text-[#a86a17]">
                          {row.pending_count} chưa xác nhận
                        </small>
                      )}
                    </div>
                  ),
                },
                {
                  key: 'lesson_total',
                  header: 'Phí buổi học',
                  render: (row) => (
                    <span className="font-semibold tabular-nums">
                      {formatVnd(row.lesson_total)}
                    </span>
                  ),
                },
                {
                  key: 'adjustment',
                  header: 'Điều chỉnh',
                  render: (row) => (
                    <span className="tabular-nums">
                      {row.adjustment_total === 0
                        ? '0 đ'
                        : `${row.adjustment_total > 0 ? '+' : ''}${formatVnd(row.adjustment_total)}`}
                    </span>
                  ),
                },
                {
                  key: 'total_due',
                  header: 'Tổng phải thu',
                  render: (row) => (
                    <span className="font-extrabold tabular-nums">
                      {formatVnd(row.total_due)}
                    </span>
                  ),
                },
                {
                  key: 'status',
                  header: 'Trạng thái',
                  render: (row) => <TuitionStatusBadge status={row.status} />,
                },
                {
                  key: 'actions',
                  header: 'Thao tác',
                  render: (row) => (
                    <div className="flex flex-wrap gap-1.5">
                      <Link
                        href={`/tuition/${row.student_id}/${row.period_id}`}
                        className={buttonVariants({
                          variant: 'secondary',
                          size: 'sm',
                        })}
                      >
                        <Eye className="size-3.5" aria-hidden="true" />
                        Chi tiết
                      </Link>
                      <Button
                        type="button"
                        size="sm"
                        className="bg-mint text-[#2d2540] hover:bg-mint/90"
                        onClick={() => setPreviewTarget(row)}
                      >
                        Xem trước
                      </Button>
                      {row.status !== 'FINALIZED' && (
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          onClick={() => setAdjustTarget(row)}
                        >
                          Điều chỉnh
                        </Button>
                      )}
                    </div>
                  ),
                },
              ]}
              emptyState={
                <EmptyState
                  framed={false}
                  title="Chưa có dữ liệu học phí"
                  description="Chưa có học sinh hoặc buổi học nào trong kỳ này."
                />
              }
            />
          )}
        </div>
      ) : (
        <div>
          <div className="my-4 flex flex-wrap items-center gap-2.5">
            <div className="w-[185px]">
              <SelectDropdown
                value={studentFilter}
                onChange={setStudentFilter}
                options={studentOptions}
                placeholder="Tất cả học sinh"
              />
            </div>
          </div>

          {historyQuery.isLoading ? (
            <LoadingState label="Đang tải lịch sử học phí..." />
          ) : historyQuery.isError ? (
            <ErrorState
              message="Không thể tải lịch sử học phí đã chốt."
              onRetry={() => historyQuery.refetch()}
            />
          ) : (
            <DataTable
              caption="Danh sách bảng học phí đã chốt"
              rows={historyQuery.data?.items ?? []}
              rowKey={(row) => row.id}
              columns={[
                {
                  key: 'period',
                  header: 'Kỳ học phí',
                  render: (row) => (
                    <span className="font-bold">Kỳ {row.period_label}</span>
                  ),
                },
                {
                  key: 'student',
                  header: 'Học sinh',
                  render: (row) => (
                    <span className="font-bold">
                      {row.student_name ?? 'Học sinh'}
                    </span>
                  ),
                },
                {
                  key: 'total_due',
                  header: 'Tổng phải thu',
                  render: (row) => (
                    <span className="font-extrabold tabular-nums">
                      {row.total_due !== null && row.total_due !== undefined
                        ? formatVnd(row.total_due)
                        : '—'}
                    </span>
                  ),
                },
                {
                  key: 'due_date',
                  header: 'Hạn thanh toán',
                  render: (row) => row.due_date || '—',
                },
                {
                  key: 'actions',
                  header: 'Thao tác',
                  render: (row) => (
                    <Link
                      href={`/tuition/${row.student_id}/${row.period_id}`}
                      className={buttonVariants({
                        variant: 'secondary',
                        size: 'sm',
                      })}
                    >
                      <Eye className="size-3.5" aria-hidden="true" />
                      Xem phiếu
                    </Link>
                  ),
                },
              ]}
              emptyState={
                <EmptyState
                  framed={false}
                  title="Chưa có bảng học phí nào được chốt"
                  description="Các bảng học phí sau khi chốt kỳ sẽ lưu snapshot bất biến tại đây."
                />
              }
            />
          )}
        </div>
      )}

      {previewTarget && (
        <TuitionPreviewDialog
          open={Boolean(previewTarget)}
          onOpenChange={(open) => {
            if (!open) setPreviewTarget(null);
          }}
          studentId={previewTarget.student_id}
          periodId={previewTarget.period_id}
        />
      )}

      {adjustTarget && (
        <TuitionAdjustmentDialog
          open={Boolean(adjustTarget)}
          onOpenChange={(open) => {
            if (!open) setAdjustTarget(null);
          }}
          studentId={adjustTarget.student_id}
          periodId={adjustTarget.period_id}
          statementId={adjustTarget.statement_id}
        />
      )}
    </div>
  );
}
