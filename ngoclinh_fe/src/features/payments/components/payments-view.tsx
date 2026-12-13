'use client';

import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Banknote,
  CheckCircle2,
  Clock,
  Plus,
  Wallet,
} from 'lucide-react';
import { DataTable } from '@/components/common/data-table';
import { PageHeader } from '@/components/common/page-header';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '@/components/common/states';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SelectDropdown } from '@/components/ui/select';
import { formatVnd } from '@/features/students/components/student-status-badge';
import { useStudentsQuery } from '@/features/students/queries/useStudentsQuery';
import {
  useDebtsQuery,
  usePaymentsListQuery,
} from '../queries/usePaymentsQuery';
import type {
  DebtItem,
  DebtPaymentStatus,
  PaymentMethod,
  PaymentStatus,
} from '../types/payments.types';
import {
  CreatePaymentDialog,
  METHOD_LABELS,
  PaymentDetailDialog,
} from './payment-dialogs';
import { PaymentsNotebook } from './payments-notebook';

import {
  DEBT_STATUS_OPTIONS,
  PAYMENT_METHOD_OPTIONS,
  PAYMENT_STATUS_OPTIONS,
  type PaymentsTab,
} from '../constant/payments.constant';

function DebtStatusBadge({
  status,
  isOverdue,
}: {
  status: DebtPaymentStatus;
  isOverdue: boolean;
}) {
  if (status === 'PAID') return <Badge tone="mint">Đã đóng đủ</Badge>;
  if (isOverdue) return <Badge tone="pink">Quá hạn</Badge>;
  if (status === 'PARTIAL') return <Badge tone="yellow">Đóng một phần</Badge>;
  return <Badge tone="neutral">Chưa đóng</Badge>;
}

export function PaymentsView() {
  const [tab, setTab] = useState<PaymentsTab>('debts');
  const [debtView, setDebtView] = useState<'notebook' | 'table'>('notebook');
  const [studentFilter, setStudentFilter] = useState('');
  const [debtStatusFilter, setDebtStatusFilter] = useState('');
  const [methodFilter, setMethodFilter] = useState('');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('');
  const [receivedFrom, setReceivedFrom] = useState('');
  const [receivedTo, setReceivedTo] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [selectedDebtForPay, setSelectedDebtForPay] = useState<DebtItem | null>(
    null,
  );
  const [selectedPaymentId, setSelectedPaymentId] = useState<string | null>(
    null,
  );

  const { data: students } = useStudentsQuery({ page: 1, page_size: 100 });

  const debtsQuery = useDebtsQuery(
    {
      student_id: studentFilter || undefined,
      payment_status: (debtStatusFilter || undefined) as
        | DebtPaymentStatus
        | undefined,
      page: 1,
      page_size: 100,
    },
    tab !== 'debts' || debtView === 'table',
  );

  const paymentsQuery = usePaymentsListQuery(
    {
      student_id: studentFilter || undefined,
      method: (methodFilter || undefined) as PaymentMethod | undefined,
      status: (paymentStatusFilter || undefined) as PaymentStatus | undefined,
      received_from: receivedFrom || undefined,
      received_to: receivedTo || undefined,
      page: 1,
      page_size: 100,
    },
    tab === 'payments',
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

  const studentDebtRows = useMemo(() => {
    const map = new Map<
      string,
      {
        student_id: string;
        student_name: string;
        periods_count: number;
        total_due: number;
        paid_amount: number;
        balance: number;
        overdue_count: number;
        first_open_debt: DebtItem | null;
      }
    >();
    for (const item of debtsQuery.data?.items ?? []) {
      const entry = map.get(item.student_id) ?? {
        student_id: item.student_id,
        student_name: item.student_name,
        periods_count: 0,
        total_due: 0,
        paid_amount: 0,
        balance: 0,
        overdue_count: 0,
        first_open_debt: null,
      };
      entry.periods_count += 1;
      entry.total_due += item.total_due;
      entry.paid_amount += item.paid_amount;
      entry.balance += item.balance;
      if (item.is_overdue) entry.overdue_count += 1;
      if (item.balance > 0 && !entry.first_open_debt) {
        entry.first_open_debt = item;
      }
      map.set(item.student_id, entry);
    }
    return Array.from(map.values());
  }, [debtsQuery.data]);

  const overdueAmount = useMemo(() => {
    return (debtsQuery.data?.items ?? [])
      .filter((d) => d.is_overdue)
      .reduce((s, d) => s + d.balance, 0);
  }, [debtsQuery.data]);

  const summary = debtsQuery.data?.summary ?? {
    total_due: 0,
    total_paid: 0,
    total_balance: 0,
    overdue_count: 0,
  };

  return (
    <div className="space-y-4">
      <PageHeader
        eyebrow="THANH TOÁN & CÔNG NỢ"
        title="Thanh toán"
        description="Theo dõi tiền thực nhận, khoản còn nợ và lịch sử."
      />

      {!(tab === 'debts' && debtView === 'notebook') && (
        <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 lg:grid-cols-4">
          <div className="border-2 border-border bg-white p-4 shadow-[6px_6px_0_var(--pink)] -rotate-[0.8deg]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-muted-foreground">
                Tổng phải thu
              </span>
              <span className="inline-grid h-8 w-8 place-items-center rounded-full border-[1.5px] border-border bg-primary text-[#2d2540]">
                <Wallet className="size-4" aria-hidden="true" />
              </span>
            </div>
            <b className="mt-2 mb-1 block text-2xl font-extrabold tabular-nums">
              {formatVnd(summary.total_due)}
            </b>
            <small className="text-[11px] text-muted-foreground">
              Tất cả bảng đã chốt
            </small>
          </div>

          <div className="border-2 border-border bg-white p-4 shadow-[6px_6px_0_var(--mint)]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-muted-foreground">
                Đã thanh toán
              </span>
              <span className="inline-grid h-8 w-8 place-items-center rounded-full border-[1.5px] border-border bg-mint text-[#2d2540]">
                <CheckCircle2 className="size-4" aria-hidden="true" />
              </span>
            </div>
            <b className="mt-2 mb-1 block text-2xl font-extrabold tabular-nums">
              {formatVnd(summary.total_paid)}
            </b>
            <small className="text-[11px] text-muted-foreground">
              Phân bổ hợp lệ
            </small>
          </div>

          <div className="border-2 border-border bg-white p-4 shadow-[6px_6px_0_var(--primary)] rotate-[0.8deg]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-muted-foreground">
                Còn phải thu
              </span>
              <span className="inline-grid h-8 w-8 place-items-center rounded-full border-[1.5px] border-border bg-pink text-[#2d2540]">
                <Clock className="size-4" aria-hidden="true" />
              </span>
            </div>
            <b className="mt-2 mb-1 block text-2xl font-extrabold tabular-nums">
              {formatVnd(summary.total_balance)}
            </b>
            <small className="text-[11px] text-muted-foreground">
              Không cộng trùng nợ cũ
            </small>
          </div>

          <div className="border-2 border-border bg-white p-4 shadow-[6px_6px_0_var(--pink)]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-muted-foreground">
                Nợ quá hạn
              </span>
              <span className="inline-grid h-8 w-8 place-items-center rounded-full border-[1.5px] border-border bg-card text-[#2d2540]">
                <AlertTriangle className="size-4" aria-hidden="true" />
              </span>
            </div>
            <b className="mt-2 mb-1 block text-2xl font-extrabold tabular-nums">
              {formatVnd(overdueAmount)}
            </b>
            <small className="text-[11px] text-muted-foreground">
              {summary.overdue_count} khoản quá hạn
            </small>
          </div>
        </div>
      )}

      <div className="mt-3 mb-5 flex flex-wrap gap-0" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'debts'}
          onClick={() => setTab('debts')}
          className={
            tab === 'debts'
              ? 'z-[1] -mr-[2px] border-2 border-border bg-primary px-4 py-2 text-xs font-bold text-[#2d2540] shadow-[3px_3px_0_var(--border)] cursor-pointer'
              : '-mr-[2px] border-2 border-border bg-card px-4 py-2 text-xs font-bold text-foreground cursor-pointer'
          }
        >
          Công nợ theo kỳ
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'by_student'}
          onClick={() => setTab('by_student')}
          className={
            tab === 'by_student'
              ? 'z-[1] -mr-[2px] border-2 border-border bg-primary px-4 py-2 text-xs font-bold text-[#2d2540] shadow-[3px_3px_0_var(--border)] cursor-pointer'
              : '-mr-[2px] border-2 border-border bg-card px-4 py-2 text-xs font-bold text-foreground cursor-pointer'
          }
        >
          Công nợ theo học sinh
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'payments'}
          onClick={() => setTab('payments')}
          className={
            tab === 'payments'
              ? 'z-[1] border-2 border-border bg-primary px-4 py-2 text-xs font-bold text-[#2d2540] shadow-[3px_3px_0_var(--border)] cursor-pointer'
              : 'border-2 border-border bg-card px-4 py-2 text-xs font-bold text-foreground cursor-pointer'
          }
        >
          Lịch sử thanh toán
        </button>
      </div>

      {tab === 'debts' ? (
        <div className="space-y-4">
          <div
            role="group"
            aria-label="Cách xem công nợ theo kỳ"
            className="flex flex-wrap gap-2"
          >
            <Button
              size="sm"
              variant={debtView === 'notebook' ? 'primary' : 'secondary'}
              aria-pressed={debtView === 'notebook'}
              onClick={() => setDebtView('notebook')}
            >
              Sổ thu
            </Button>
            <Button
              size="sm"
              variant={debtView === 'table' ? 'primary' : 'secondary'}
              aria-pressed={debtView === 'table'}
              onClick={() => setDebtView('table')}
            >
              Bảng dữ liệu
            </Button>
          </div>
          {debtView === 'notebook' ? (
            <PaymentsNotebook
              onCollect={(debt) => {
                setSelectedDebtForPay(debt);
                setCreateOpen(true);
              }}
              onCreate={() => {
                setSelectedDebtForPay(null);
                setCreateOpen(true);
              }}
              onViewPayments={(studentId) => {
                setStudentFilter(studentId);
                setTab('payments');
              }}
            />
          ) : (
            <>
              <div className="my-4 flex flex-wrap items-center gap-2.5">
                <div className="w-[185px]">
                  <SelectDropdown
                    value={studentFilter}
                    onChange={setStudentFilter}
                    options={studentOptions}
                    placeholder="Tất cả học sinh"
                  />
                </div>
                <div className="w-[175px]">
                  <SelectDropdown
                    value={debtStatusFilter}
                    onChange={setDebtStatusFilter}
                    options={DEBT_STATUS_OPTIONS}
                    placeholder="Mọi trạng thái"
                  />
                </div>
                <div className="ml-auto">
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      setSelectedDebtForPay(null);
                      setCreateOpen(true);
                    }}
                  >
                    <Plus className="size-4" aria-hidden="true" />
                    Ghi nhận thanh toán
                  </Button>
                </div>
              </div>

              {debtsQuery.isLoading ? (
                <LoadingState label="Đang tải danh sách công nợ..." />
              ) : debtsQuery.isError ? (
                <ErrorState
                  message="Không thể tải danh sách công nợ."
                  onRetry={() => debtsQuery.refetch()}
                />
              ) : (
                <DataTable
                  caption="Danh sách công nợ theo kỳ đã chốt"
                  rows={debtsQuery.data?.items ?? []}
                  rowKey={(row) => row.statement_id}
                  columns={[
                    {
                      key: 'student',
                      header: 'Học sinh',
                      render: (row) => (
                        <span className="font-bold">{row.student_name}</span>
                      ),
                    },
                    {
                      key: 'period',
                      header: 'Kỳ học phí',
                      render: (row) => `Kỳ ${row.period_label}`,
                    },
                    {
                      key: 'total_due',
                      header: 'Phải thu',
                      render: (row) => (
                        <span className="tabular-nums">
                          {formatVnd(row.total_due)}
                        </span>
                      ),
                    },
                    {
                      key: 'paid',
                      header: 'Đã thu',
                      render: (row) => (
                        <span className="tabular-nums">
                          {formatVnd(row.paid_amount)}
                        </span>
                      ),
                    },
                    {
                      key: 'balance',
                      header: 'Dư nợ',
                      render: (row) => (
                        <span className="font-extrabold tabular-nums">
                          {formatVnd(row.balance)}
                        </span>
                      ),
                    },
                    {
                      key: 'due_date',
                      header: 'Hạn thanh toán',
                      render: (row) => row.due_date || '—',
                    },
                    {
                      key: 'status',
                      header: 'Trạng thái',
                      render: (row) => (
                        <DebtStatusBadge
                          status={row.payment_status}
                          isOverdue={row.is_overdue}
                        />
                      ),
                    },
                    {
                      key: 'actions',
                      header: 'Thao tác',
                      render: (row) =>
                        row.balance > 0 ? (
                          <Button
                            type="button"
                            size="sm"
                            className="bg-mint text-[#2d2540] hover:bg-mint/90"
                            onClick={() => {
                              setSelectedDebtForPay(row);
                              setCreateOpen(true);
                            }}
                          >
                            <Banknote className="size-3.5" aria-hidden="true" />
                            Thu tiền
                          </Button>
                        ) : (
                          '—'
                        ),
                    },
                  ]}
                  emptyState={
                    <EmptyState
                      framed={false}
                      title="Chưa có khoản công nợ"
                      description="Các bảng học phí sau khi chốt kỳ ở mục Học phí sẽ xuất hiện tại đây."
                    />
                  }
                />
              )}
            </>
          )}
        </div>
      ) : tab === 'by_student' ? (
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
            <div className="ml-auto">
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  setSelectedDebtForPay(null);
                  setCreateOpen(true);
                }}
              >
                <Plus className="size-4" aria-hidden="true" />
                Ghi nhận thanh toán
              </Button>
            </div>
          </div>

          {debtsQuery.isLoading ? (
            <LoadingState label="Đang tổng hợp công nợ theo học sinh..." />
          ) : (
            <DataTable
              caption="Công nợ tổng hợp theo học sinh"
              rows={studentDebtRows}
              rowKey={(row) => row.student_id}
              columns={[
                {
                  key: 'student',
                  header: 'Học sinh',
                  render: (row) => (
                    <span className="font-bold">{row.student_name}</span>
                  ),
                },
                {
                  key: 'periods',
                  header: 'Số kỳ đã chốt',
                  render: (row) => `${row.periods_count} kỳ`,
                },
                {
                  key: 'total_due',
                  header: 'Tổng phải thu',
                  render: (row) => (
                    <span className="tabular-nums">
                      {formatVnd(row.total_due)}
                    </span>
                  ),
                },
                {
                  key: 'paid',
                  header: 'Đã thanh toán',
                  render: (row) => (
                    <span className="tabular-nums">
                      {formatVnd(row.paid_amount)}
                    </span>
                  ),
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
                  key: 'actions',
                  header: 'Thao tác',
                  render: (row) =>
                    row.first_open_debt ? (
                      <Button
                        type="button"
                        size="sm"
                        className="bg-mint text-[#2d2540] hover:bg-mint/90"
                        onClick={() => {
                          setSelectedDebtForPay(row.first_open_debt);
                          setCreateOpen(true);
                        }}
                      >
                        <Banknote className="size-3.5" aria-hidden="true" />
                        Thu tiền
                      </Button>
                    ) : (
                      <Badge tone="mint">Đã thu đủ</Badge>
                    ),
                },
              ]}
              emptyState={
                <EmptyState
                  framed={false}
                  title="Chưa có dữ liệu công nợ"
                  description="Chưa có học sinh nào có khoản học phí đã chốt."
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
            <div className="w-[165px]">
              <SelectDropdown
                value={methodFilter}
                onChange={setMethodFilter}
                options={PAYMENT_METHOD_OPTIONS}
                placeholder="Mọi phương thức"
              />
            </div>
            <div className="w-[155px]">
              <SelectDropdown
                value={paymentStatusFilter}
                onChange={setPaymentStatusFilter}
                options={PAYMENT_STATUS_OPTIONS}
                placeholder="Mọi giao dịch"
              />
            </div>
            <Input
              type="date"
              value={receivedFrom}
              onChange={(e) => setReceivedFrom(e.target.value)}
              className="h-9 w-[145px] bg-white px-2.5 py-1.5 text-xs"
              aria-label="Từ ngày"
            />
            <Input
              type="date"
              value={receivedTo}
              onChange={(e) => setReceivedTo(e.target.value)}
              className="h-9 w-[145px] bg-white px-2.5 py-1.5 text-xs"
              aria-label="Đến ngày"
            />
            <div className="ml-auto flex items-center gap-3">
              <span className="text-xs font-bold">
                Thực thu:{' '}
                <b className="text-sm tabular-nums">
                  {formatVnd(paymentsQuery.data?.total_collected ?? 0)}
                </b>
              </span>
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  setSelectedDebtForPay(null);
                  setCreateOpen(true);
                }}
              >
                <Plus className="size-4" aria-hidden="true" />
                Ghi nhận thanh toán
              </Button>
            </div>
          </div>

          {paymentsQuery.isLoading ? (
            <LoadingState label="Đang tải lịch sử thanh toán..." />
          ) : paymentsQuery.isError ? (
            <ErrorState
              message="Không thể tải lịch sử thanh toán."
              onRetry={() => paymentsQuery.refetch()}
            />
          ) : (
            <DataTable
              caption="Lịch sử giao dịch thực nhận"
              rows={paymentsQuery.data?.items ?? []}
              rowKey={(row) => row.id}
              columns={[
                {
                  key: 'date',
                  header: 'Ngày nhận',
                  render: (row) => (
                    <span className="font-bold">{row.received_date}</span>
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
                  key: 'amount',
                  header: 'Số tiền',
                  render: (row) => (
                    <span className="font-extrabold tabular-nums">
                      {formatVnd(row.amount)}
                    </span>
                  ),
                },
                {
                  key: 'method',
                  header: 'Phương thức',
                  render: (row) =>
                    row.method
                      ? (METHOD_LABELS[row.method] ?? row.method)
                      : '—',
                },
                {
                  key: 'status',
                  header: 'Trạng thái',
                  render: (row) => (
                    <Badge tone={row.status === 'ACTIVE' ? 'mint' : 'neutral'}>
                      {row.status === 'ACTIVE' ? 'Có hiệu lực' : 'Đã hủy'}
                    </Badge>
                  ),
                },
                {
                  key: 'actions',
                  header: 'Thao tác',
                  render: (row) => (
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => setSelectedPaymentId(row.id)}
                    >
                      Chi tiết
                    </Button>
                  ),
                },
              ]}
              emptyState={
                <EmptyState
                  framed={false}
                  title="Chưa có giao dịch thanh toán"
                  description="Bấm Ghi nhận thanh toán khi nhận học phí từ phụ huynh hoặc học sinh."
                />
              }
            />
          )}
        </div>
      )}

      <CreatePaymentDialog
        key={
          selectedDebtForPay?.statement_id ??
          (createOpen ? 'new-open' : 'closed')
        }
        open={createOpen}
        onOpenChange={(val) => {
          setCreateOpen(val);
          if (!val) setSelectedDebtForPay(null);
        }}
        defaultDebt={selectedDebtForPay}
      />

      <PaymentDetailDialog
        paymentId={selectedPaymentId}
        onClose={() => setSelectedPaymentId(null)}
      />
    </div>
  );
}
