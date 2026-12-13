'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Check,
  Filter,
  Plus,
} from 'lucide-react';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '@/components/common/states';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { SelectDropdown } from '@/components/ui/select';
import { StickyNote } from '@/components/ui/paper';
import {
  formatHcmDateVi,
  toHcmDateYmd,
} from '@/features/schedule/components/lesson-status-badge';
import { formatVnd } from '@/features/students/components/student-status-badge';
import { useBillingPeriodsQuery } from '@/features/tuition/queries/useTuitionQuery';
import { useDebtDetailQuery, useDebtsQuery } from '../queries/usePaymentsQuery';
import type { DebtItem, DebtListResponse } from '../types/payments.types';

const PAGE_SIZE = 15;

export function PaymentsNotebook({
  onCollect,
  onCreate,
  onViewPayments,
}: {
  onCollect: (debt: DebtItem) => void;
  onCreate: () => void;
  onViewPayments: (studentId: string) => void;
}) {
  const periodsQuery = useBillingPeriodsQuery();
  const [selectedPeriodId, setSelectedPeriodId] = useState('');
  const [outstandingOnly, setOutstandingOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [detailId, setDetailId] = useState<string | null>(null);
  const periods = [...(periodsQuery.data ?? [])].sort((a, b) =>
    b.period_start.localeCompare(a.period_start),
  );
  const today = toHcmDateYmd(new Date());
  const latestDebtQuery = useDebtsQuery(
    { page: 1, page_size: 1 },
    periodsQuery.isSuccess && periods.length > 0,
  );
  const latestDataPeriod = periods.find(
    (item) => item.id === latestDebtQuery.data?.items[0]?.period_id,
  );
  const defaultPeriod =
    latestDataPeriod ??
    periods.find(
      (item) => item.period_start <= today && item.period_end >= today,
    ) ??
    periods[0];
  const period =
    periods.find((item) => item.id === selectedPeriodId) ?? defaultPeriod;
  const ready =
    Boolean(period) && (Boolean(selectedPeriodId) || latestDebtQuery.isSuccess);
  const summaryQuery = useDebtsQuery(
    { period_id: period?.id, page: 1, page_size: 1 },
    ready,
  );
  const listQuery = useDebtsQuery(
    {
      period_id: period?.id,
      outstanding: outstandingOnly ? true : undefined,
      page,
      page_size: PAGE_SIZE,
    },
    ready,
  );
  const totals = summaryQuery.data?.summary;
  const rows = listQuery.data?.items ?? [];

  if (periodsQuery.isLoading)
    return <LoadingState label="Đang mở sổ thu học phí…" />;
  if (periodsQuery.isError)
    return (
      <ErrorState
        message="Không thể tải kỳ học phí."
        onRetry={() => periodsQuery.refetch()}
      />
    );
  if (!period)
    return (
      <EmptyState
        title="Sổ thu đang chờ kỳ đầu tiên"
        description="Tạo kỳ và chốt bảng học phí ở mục Học phí để bắt đầu ghi sổ thu."
      />
    );
  if (!selectedPeriodId && latestDebtQuery.isPending)
    return <LoadingState label="Đang tìm kỳ có dữ liệu thu học phí…" />;
  if (!selectedPeriodId && latestDebtQuery.isError)
    return (
      <ErrorState
        message="Không thể xác định kỳ có dữ liệu thu học phí."
        onRetry={() => latestDebtQuery.refetch()}
      />
    );

  return (
    <div className="space-y-7 pb-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="w-full sm:w-[240px]">
          <label htmlFor="notebook-period" className="sr-only">
            Kỳ học phí
          </label>
          <SelectDropdown
            id="notebook-period"
            value={period.id}
            onChange={(value) => {
              setSelectedPeriodId(value);
              setPage(1);
            }}
            options={periods.map((item) => ({
              value: item.id,
              label: `Kỳ ${item.label}`,
            }))}
          />
        </div>
        <Button
          size="sm"
          variant={outstandingOnly ? 'pink' : 'secondary'}
          aria-pressed={outstandingOnly}
          onClick={() => {
            setOutstandingOnly(!outstandingOnly);
            setPage(1);
          }}
        >
          <Filter aria-hidden="true" />
          {outstandingOnly ? 'Đang lọc còn nợ' : 'Lọc còn nợ'}
        </Button>
        <Button size="sm" className="sm:ml-auto" onClick={onCreate}>
          <Plus aria-hidden="true" />
          Ghi nhận thanh toán
        </Button>
      </div>

      <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,760px)_minmax(210px,1fr)]">
        <section
          aria-label="Sổ thu học phí theo kỳ"
          className="notebook-paper relative mt-3 min-w-0 px-3 pt-10 pb-5 pl-[46px] sm:px-6 sm:pt-[30px] sm:pb-[26px] sm:pl-[54px] lg:-rotate-[0.6deg]"
        >
          <span
            aria-hidden="true"
            className="paper-tape left-5 w-[72px] sm:left-[calc(50%-55px)] sm:w-[110px]"
          />
          <div
            role="status"
            aria-label="Tổng kết thu học phí"
            className="absolute -top-[22px] right-2 max-w-[calc(100%-105px)] rotate-[4deg] border-2 border-border bg-primary px-2 py-0.5 font-hand text-[21px] leading-8 text-[#c72d43] shadow-[3px_3px_0_var(--mint)] sm:right-4 sm:px-3.5 sm:text-[26px]"
          >
            Đã thu đủ{' '}
            {summaryQuery.isLoading ? '…' : (totals?.fully_paid_count ?? '—')}/
            {summaryQuery.isLoading ? '…' : (totals?.collectible_count ?? '—')}{' '}
            bạn
          </div>
          <h2 className="font-hand text-[27px] leading-9 sm:text-[30px]">
            Sổ thu học phí
          </h2>
          <p className="mb-5 font-hand text-xl leading-9 text-muted-foreground">
            Kỳ {period.label} · {formatHcmDateVi(period.period_start)} –{' '}
            {formatHcmDateVi(period.period_end)}
          </p>
          {outstandingOnly && (
            <p className="mb-3 bg-white/90 text-xs font-bold leading-6 text-[#b8326a]">
              Đang hiển thị {listQuery.data?.total ?? '…'} bạn còn nợ. Tem tổng
              kết tính cả kỳ.
            </p>
          )}
          {summaryQuery.isError && (
            <p
              role="alert"
              className="mb-3 bg-white/90 text-xs text-destructive"
            >
              Chưa tải được tổng kết kỳ.{' '}
              <button
                type="button"
                className="underline"
                onClick={() => summaryQuery.refetch()}
              >
                Thử lại
              </button>
            </p>
          )}
          {listQuery.isLoading ? (
            <LoadingState label="Đang ghi lại các khoản thu…" />
          ) : listQuery.isError ? (
            <ErrorState
              framed={false}
              message="Không thể tải các dòng trong sổ thu."
              onRetry={() => listQuery.refetch()}
            />
          ) : rows.length ? (
            <ol
              aria-label="Danh sách học sinh trong sổ thu"
              start={(page - 1) * PAGE_SIZE + 1}
            >
              {rows.map((debt, index) => (
                <li key={debt.statement_id}>
                  <button
                    type="button"
                    aria-label={`${debt.balance > 0 ? 'Thu học phí' : 'Xem thanh toán'}: ${debt.student_name}`}
                    onClick={() =>
                      debt.balance > 0
                        ? onCollect(debt)
                        : setDetailId(debt.statement_id)
                    }
                    className="block w-full rounded-sm px-1 text-left transition-colors hover:bg-primary/20 focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <div className="grid min-h-9 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 font-hand text-[22px] leading-9 sm:text-[25px]">
                      <span className="min-w-0 break-words">
                        {(page - 1) * PAGE_SIZE + index + 1}.{' '}
                        {debt.student_name}
                      </span>
                      {debt.total_due <= 0 ? (
                        <span className="text-lg text-muted-foreground">
                          Không phải thu
                        </span>
                      ) : debt.balance <= 0 ? (
                        <span className="inline-flex flex-wrap items-center justify-end gap-1 text-right text-[#2a49d8]">
                          <Check
                            className="size-4 shrink-0"
                            aria-hidden="true"
                          />
                          Đã thu đủ
                        </span>
                      ) : debt.payment_status === 'PARTIAL' ? (
                        <span className="text-right text-[#a86316]">
                          Thu một phần
                        </span>
                      ) : (
                        <span className="max-w-[165px] -rotate-[3deg] rounded-[50%] border-2 border-[#e63950] px-2 text-right text-[#d52e46] sm:max-w-[225px] sm:px-3">
                          Còn nợ {formatVnd(debt.balance)}
                        </span>
                      )}
                    </div>
                    <div className="flex min-h-9 flex-wrap items-center justify-between gap-x-2 bg-white/65 font-sans text-[10px] leading-[18px] text-muted-foreground sm:text-[11px]">
                      <span>
                        Phải thu {formatVnd(debt.total_due)} · Đã thu{' '}
                        {formatVnd(debt.paid_amount)}
                      </span>
                      {debt.balance > 0 && (
                        <span
                          className={
                            debt.is_overdue ? 'font-bold text-[#d52e46]' : ''
                          }
                        >
                          {debt.is_overdue ? 'Quá hạn · ' : ''}
                          {debt.payment_status === 'PARTIAL'
                            ? `Còn ${formatVnd(debt.balance)}`
                            : debt.due_date
                              ? `Hạn ${formatHcmDateVi(debt.due_date)}`
                              : 'Chưa đặt hạn'}
                        </span>
                      )}
                    </div>
                  </button>
                </li>
              ))}
            </ol>
          ) : (
            <div className="space-y-3 py-9">
              <p className="font-hand text-[23px] leading-9 text-muted-foreground">
                {summaryQuery.data?.total === 0
                  ? `Kỳ ${period.label} chưa có bảng học phí đã chốt.`
                  : outstandingOnly
                    ? 'Không còn bạn nào nợ học phí trong kỳ này. Nhẹ cả sổ!'
                    : 'Chưa có dòng công nợ nào trên trang này.'}
              </p>
              {summaryQuery.data?.total === 0 && (
                <div className="space-y-3 bg-white/80 p-2 text-xs leading-6">
                  <p>
                    Sổ thu hiển thị các bảng học phí đã chốt. Buổi học và học
                    phí chưa chốt được xem ở mục Học phí.
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    {latestDataPeriod && latestDataPeriod.id !== period.id && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setSelectedPeriodId(latestDataPeriod.id);
                          setOutstandingOnly(false);
                          setPage(1);
                        }}
                      >
                        Mở kỳ {latestDataPeriod.label} có dữ liệu
                      </Button>
                    )}
                    <Link href="/tuition" className="font-bold underline">
                      Xem và chốt học phí
                    </Link>
                  </div>
                </div>
              )}
            </div>
          )}
          <NotebookTotals summary={totals} loading={summaryQuery.isLoading} />
          <p className="mt-4 bg-white/80 text-[10px] leading-5 text-muted-foreground">
            Chọn tên học sinh để thu tiền hoặc xem khoản đã thu. Sổ tự cập nhật
            từ giao dịch thanh toán.
          </p>
        </section>

        <aside className="grid gap-5 sm:grid-cols-2 xl:grid-cols-1">
          <StickyNote className="rotate-1 bg-primary px-4 pt-5 pb-4 font-sans text-[13px] leading-relaxed shadow-[5px_5px_0_var(--pink)]">
            <h3 className="mb-1.5 font-hand text-[25px] font-normal leading-[1.2]">
              Ghi chú bên lề
            </h3>
            <p>
              Mèo nhắc nhỏ: chọn đúng kỳ, đối chiếu đúng bạn rồi hãy ghi nhận
              học phí nhé! Khoản thu một phần vẫn còn trong danh sách cần thu. ♡
            </p>
          </StickyNote>
          <div className="border-2 border-border bg-primary/35 p-4 shadow-[4px_4px_0_var(--pink)] sm:-rotate-[1deg]">
            <h3 className="mb-3 text-sm font-extrabold">Chốt sổ kỳ này</h3>
            <dl className="space-y-3 text-xs">
              <div className="flex justify-between gap-2">
                <dt>Còn cần thu</dt>
                <dd className="font-extrabold">
                  {totals?.outstanding_count ?? '—'} bạn
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt>Thu một phần</dt>
                <dd className="font-extrabold">
                  {totals?.partial_count ?? '—'} bạn
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt>Khoản quá hạn</dt>
                <dd className="font-extrabold text-[#d52e46]">
                  {totals?.overdue_count ?? '—'}
                </dd>
              </div>
            </dl>
            <p className="mt-4 border-t border-dashed border-border/30 pt-3 text-[10px] leading-5 text-muted-foreground">
              Tính trên các bảng học phí đã chốt trong kỳ. Bảng không phải thu
              tiền được ghi riêng, không cộng vào tem đã thu đủ.
            </p>
          </div>
        </aside>
      </div>
      {listQuery.data && listQuery.data.total > PAGE_SIZE && (
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button
            variant="secondary"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            <ArrowLeft aria-hidden="true" />
            Trang trước
          </Button>
          <span className="text-xs">
            Trang {page}/{Math.ceil(listQuery.data.total / PAGE_SIZE)} ·{' '}
            {listQuery.data.total} dòng
          </span>
          <Button
            variant="secondary"
            size="sm"
            disabled={page * PAGE_SIZE >= listQuery.data.total}
            onClick={() => setPage(page + 1)}
          >
            Trang sau
            <ArrowRight aria-hidden="true" />
          </Button>
        </div>
      )}
      {detailId && (
        <CollectedDebtDialog
          statementId={detailId}
          onClose={() => setDetailId(null)}
          onViewPayments={onViewPayments}
        />
      )}
    </div>
  );
}

function NotebookTotals({
  summary,
  loading,
}: {
  summary: DebtListResponse['summary'] | undefined;
  loading: boolean;
}) {
  return (
    <dl className="mt-6 grid gap-3 border-t-2 border-dashed border-border/30 bg-white/90 py-3 sm:grid-cols-3">
      {[
        { label: 'Tổng phải thu', value: summary?.total_due },
        { label: 'Đã thu', value: summary?.total_paid },
        { label: 'Còn nợ', value: summary?.total_balance },
      ].map(({ label, value }) => (
        <div key={label}>
          <dt className="text-[11px] font-bold text-muted-foreground">
            {label}
          </dt>
          <dd className="mt-1 break-words text-base font-extrabold tabular-nums">
            {loading ? '…' : value === undefined ? '—' : formatVnd(value)}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function CollectedDebtDialog({
  statementId,
  onClose,
  onViewPayments,
}: {
  statementId: string;
  onClose: () => void;
  onViewPayments: (studentId: string) => void;
}) {
  const query = useDebtDetailQuery(statementId);
  const debt = query.data;
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title="Đối chiếu khoản học phí"
      code="SỔ THU HỌC PHÍ"
      footer={
        <Button variant="secondary" onClick={onClose}>
          Đóng
        </Button>
      }
    >
      {query.isError ? (
        <ErrorState
          framed={false}
          message="Không thể tải khoản học phí."
          onRetry={() => query.refetch()}
        />
      ) : !debt ? (
        <LoadingState label="Đang đối chiếu khoản thu…" />
      ) : (
        <div className="space-y-5">
          <p className="text-sm font-bold">
            {debt.student_name} · Kỳ {debt.period_label}
          </p>
          <dl className="grid grid-cols-2 gap-3 border-2 border-border bg-primary/10 p-4 text-sm">
            <dt>Phải thu</dt>
            <dd className="text-right font-bold">
              {formatVnd(debt.total_due)}
            </dd>
            <dt>Đã thu</dt>
            <dd className="text-right font-bold">
              {formatVnd(debt.paid_amount)}
            </dd>
            <dt>Còn nợ</dt>
            <dd className="text-right font-bold">{formatVnd(debt.balance)}</dd>
          </dl>
          <Button onClick={() => onViewPayments(debt.student_id)}>
            <Banknote aria-hidden="true" />
            Xem giao dịch của học sinh
          </Button>
        </div>
      )}
    </Dialog>
  );
}
