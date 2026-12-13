'use client';

import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  CreditCard,
  Wallet,
} from 'lucide-react';
import { DataTable } from '@/components/common/data-table';
import { PageHeader } from '@/components/common/page-header';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/states';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { SelectDropdown } from '@/components/ui/select';
import {
  useDebtsQuery,
  usePaymentsListQuery,
} from '@/features/payments/queries/usePaymentsQuery';
import { METHOD_LABELS } from '@/features/payments/components/payment-dialogs';
import { toHcmDateYmd } from '@/features/schedule/components/lesson-status-badge';
import { useLessonsQuery } from '@/features/schedule/queries/useScheduleQuery';
import { formatVnd } from '@/features/students/components/student-status-badge';
import { useStudentsQuery } from '@/features/students/queries/useStudentsQuery';
import {
  useBillingPeriodsQuery,
  useTuitionSummaryQuery,
} from '@/features/tuition/queries/useTuitionQuery';
import {
  AreaLineChart,
  DonutChart,
  GroupedBarChart,
  HorizontalDebtChart,
  StackedBarChart,
} from './report-charts';

import {
  GROUP_OPTIONS,
  type GroupBy,
  type ReportTab,
} from '../constant/reports.constant';
import { groupDateKey } from '../utils/reports.utils';

export function ReportsView() {
  const [tab, setTab] = useState<ReportTab>('teaching');
  const [monthYm, setMonthYm] = useState(() =>
    toHcmDateYmd(new Date()).slice(0, 7),
  );
  const [studentFilter, setStudentFilter] = useState('');
  const [groupBy, setGroupBy] = useState<GroupBy>('week');

  const [y, m] = monthYm.split('-').map(Number);
  const monthStart = `${monthYm}-01`;
  const monthEnd = new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);

  const { data: students } = useStudentsQuery({ page: 1, page_size: 100 });
  const periodsQuery = useBillingPeriodsQuery();
  const activePeriodId = useMemo(
    () => periodsQuery.data?.find((p) => p.label === monthYm)?.id ?? '',
    [periodsQuery.data, monthYm],
  );

  const lessonsQuery = useLessonsQuery({
    from: `${monthStart}T00:00:00+07:00`,
    to: `${monthEnd}T23:59:59+07:00`,
    student_id: studentFilter || undefined,
  });

  const tuitionQuery = useTuitionSummaryQuery({
    period_id: activePeriodId,
    student_id: studentFilter || undefined,
    page: 1,
    page_size: 100,
  });

  const paymentsQuery = usePaymentsListQuery({
    student_id: studentFilter || undefined,
    received_from: monthStart,
    received_to: monthEnd,
    status: 'ACTIVE',
    page: 1,
    page_size: 100,
  });

  const debtsQuery = useDebtsQuery({
    student_id: studentFilter || undefined,
    page: 1,
    page_size: 100,
  });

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

  const lessons = useMemo(() => lessonsQuery.data ?? [], [lessonsQuery.data]);
  const tuitionItems = useMemo(
    () => tuitionQuery.data?.items ?? [],
    [tuitionQuery.data],
  );
  const payments = useMemo(
    () => paymentsQuery.data?.items ?? [],
    [paymentsQuery.data],
  );
  const debts = useMemo(
    () => debtsQuery.data?.items ?? [],
    [debtsQuery.data],
  );

  // KPI calculations
  const taughtCount = lessons.filter((l) => l.status === 'TAUGHT').length;
  const absentCount = lessons.filter((l) => l.status === 'ABSENT').length;
  const cancelledCount = lessons.filter((l) => l.status === 'CANCELLED').length;
  const pendingCount = lessons.filter((l) => l.status === 'PENDING').length;

  const totalFeesIncurred = tuitionItems.reduce((s, t) => s + t.total_due, 0);
  const totalFinalized = tuitionItems
    .filter((t) => t.status === 'FINALIZED')
    .reduce((s, t) => s + t.total_due, 0);
  const totalIncome = paymentsQuery.data?.total_collected ?? 0;
  const totalBalance = debtsQuery.data?.summary.total_balance ?? 0;
  const overdueCount = debtsQuery.data?.summary.overdue_count ?? 0;

  // Chart 1: Teaching stacked bar + status donut
  const teachingStacked = useMemo(() => {
    const map = new Map<
      string,
      { taught: number; absent: number; cancelled: number }
    >();
    for (const l of lessons) {
      const k = groupDateKey(toHcmDateYmd(l.start_at), groupBy);
      const entry = map.get(k) ?? { taught: 0, absent: 0, cancelled: 0 };
      if (l.status === 'TAUGHT') entry.taught += 1;
      else if (l.status === 'ABSENT') entry.absent += 1;
      else if (l.status === 'CANCELLED') entry.cancelled += 1;
      map.set(k, entry);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([label, v]) => ({ label, ...v }));
  }, [lessons, groupBy]);

  // Chart 2: Fees grouped bar (Expected draft vs Finalized) per student
  const feesGrouped = useMemo(() => {
    return tuitionItems
      .filter((t) => t.total_due > 0)
      .map((t) => ({
        label: t.student_name.split(' ').slice(-2).join(' '),
        first: t.status === 'FINALIZED' ? 0 : t.total_due,
        second: t.status === 'FINALIZED' ? t.total_due : 0,
      }));
  }, [tuitionItems]);

  // Chart 3: Income area/line + method donut
  const incomeSeries = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of payments) {
      const k = groupDateKey(p.received_date, groupBy);
      map.set(k, (map.get(k) ?? 0) + Number(p.amount));
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([label, value]) => ({ label, value }));
  }, [payments, groupBy]);

  const paymentMethodSlices = useMemo(() => {
    let bank = 0;
    let cash = 0;
    let other = 0;
    for (const p of payments) {
      if (p.method === 'BANK_TRANSFER') bank += 1;
      else if (p.method === 'CASH') cash += 1;
      else other += 1;
    }
    return [
      { label: 'Chuyển khoản', value: bank, color: '#98ece0' },
      { label: 'Tiền mặt', value: cash, color: '#f9d959' },
      { label: 'Khác', value: other, color: '#f7b2c4' },
    ];
  }, [payments]);

  // Chart 4: Horizontal debt bars per student
  const debtBars = useMemo(() => {
    const map = new Map<
      string,
      { totalDue: number; paid: number; balance: number; isOverdue: boolean }
    >();
    for (const d of debts) {
      const entry = map.get(d.student_name) ?? {
        totalDue: 0,
        paid: 0,
        balance: 0,
        isOverdue: false,
      };
      entry.totalDue += d.total_due;
      entry.paid += d.paid_amount;
      entry.balance += d.balance;
      if (d.is_overdue) entry.isOverdue = true;
      map.set(d.student_name, entry);
    }
    return Array.from(map.entries()).map(([label, v]) => ({ label, ...v }));
  }, [debts]);

  // Per-student teaching breakdown table
  const teachingRows = useMemo(() => {
    const list = (students?.items ?? []).filter(
      (s) => !studentFilter || s.id === studentFilter,
    );
    return list.map((s) => {
      const stLessons = lessons.filter((l) => l.student_id === s.id);
      return {
        id: s.id,
        name: s.full_name,
        taught: stLessons.filter((l) => l.status === 'TAUGHT').length,
        absent: stLessons.filter((l) => l.status === 'ABSENT').length,
        cancelled: stLessons.filter((l) => l.status === 'CANCELLED').length,
        pending: stLessons.filter((l) => l.status === 'PENDING').length,
        total: stLessons.length,
      };
    });
  }, [students, studentFilter, lessons]);

  const isLoading =
    lessonsQuery.isLoading ||
    tuitionQuery.isLoading ||
    paymentsQuery.isLoading ||
    debtsQuery.isLoading;
  const isError =
    lessonsQuery.isError || paymentsQuery.isError || debtsQuery.isError;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="BÁO CÁO & THỐNG KÊ"
        title="Báo cáo"
        description="Nhìn lại hoạt động giảng dạy và tình hình tài chính."
      />

      <div className="flex flex-wrap items-center gap-2.5">
        <Input
          type="month"
          value={monthYm}
          onChange={(e) => {
            if (e.target.value) setMonthYm(e.target.value);
          }}
          className="h-9 w-[155px] bg-white px-2.5 py-1.5 text-xs"
        />
        <div className="w-[185px]">
          <SelectDropdown
            value={studentFilter}
            onChange={setStudentFilter}
            options={studentOptions}
            placeholder="Tất cả học sinh"
          />
        </div>
        {(tab === 'teaching' || tab === 'income') && (
          <div className="w-[140px]">
            <SelectDropdown
              value={groupBy}
              onChange={(val) => setGroupBy(val as GroupBy)}
              options={GROUP_OPTIONS}
            />
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-0" role="tablist">
        {(
          [
            ['teaching', 'Giảng dạy'],
            ['fees', 'Học phí phát sinh'],
            ['income', 'Thực thu'],
            ['debt', 'Công nợ'],
          ] as const
        ).map(([key, label], idx, arr) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={
              tab === key
                ? `z-[1] ${idx < arr.length - 1 ? '-mr-[2px]' : ''} border-2 border-border bg-primary px-4 py-2 text-xs font-bold text-[#2d2540] shadow-[3px_3px_0_var(--border)] cursor-pointer`
                : `${idx < arr.length - 1 ? '-mr-[2px]' : ''} border-2 border-border bg-card px-4 py-2 text-xs font-bold text-foreground cursor-pointer`
            }
          >
            {label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <LoadingState label="Đang tổng hợp báo cáo..." />
      ) : isError ? (
        <ErrorState
          message="Không thể tải dữ liệu báo cáo."
          onRetry={() => {
            lessonsQuery.refetch();
            paymentsQuery.refetch();
            debtsQuery.refetch();
          }}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 lg:grid-cols-4">
            <div className="border-2 border-border bg-white p-4 shadow-[6px_6px_0_var(--pink)] -rotate-[0.8deg]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-muted-foreground">
                  Buổi đã dạy
                </span>
                <span className="inline-grid h-8 w-8 place-items-center rounded-full border-[1.5px] border-border bg-primary text-[#2d2540]">
                  <CheckCircle2 className="size-4" aria-hidden="true" />
                </span>
              </div>
              <b className="mt-2 mb-1 block text-3xl font-extrabold tabular-nums">
                {taughtCount}
              </b>
              <small className="text-[11px] text-muted-foreground">
                Trong kỳ {monthYm}
              </small>
            </div>

            <div className="border-2 border-border bg-white p-4 shadow-[6px_6px_0_var(--mint)]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-muted-foreground">
                  Học phí phát sinh
                </span>
                <span className="inline-grid h-8 w-8 place-items-center rounded-full border-[1.5px] border-border bg-mint text-[#2d2540]">
                  <Wallet className="size-4" aria-hidden="true" />
                </span>
              </div>
              <b className="mt-2 mb-1 block text-2xl font-extrabold tabular-nums">
                {formatVnd(totalFeesIncurred)}
              </b>
              <small className="text-[11px] text-muted-foreground">
                Đã chốt: {formatVnd(totalFinalized)}
              </small>
            </div>

            <div className="border-2 border-border bg-white p-4 shadow-[6px_6px_0_var(--primary)] rotate-[0.8deg]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-muted-foreground">
                  Thực thu
                </span>
                <span className="inline-grid h-8 w-8 place-items-center rounded-full border-[1.5px] border-border bg-pink text-[#2d2540]">
                  <CreditCard className="size-4" aria-hidden="true" />
                </span>
              </div>
              <b className="mt-2 mb-1 block text-2xl font-extrabold tabular-nums">
                {formatVnd(totalIncome)}
              </b>
              <small className="text-[11px] text-muted-foreground">
                Theo ngày thực nhận
              </small>
            </div>

            <div className="border-2 border-border bg-white p-4 shadow-[6px_6px_0_var(--pink)]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-muted-foreground">
                  Công nợ hiện hành
                </span>
                <span className="inline-grid h-8 w-8 place-items-center rounded-full border-[1.5px] border-border bg-card text-[#2d2540]">
                  <Clock className="size-4" aria-hidden="true" />
                </span>
              </div>
              <b className="mt-2 mb-1 block text-2xl font-extrabold tabular-nums">
                {formatVnd(totalBalance)}
              </b>
              <small className="text-[11px] text-muted-foreground">
                {overdueCount} khoản quá hạn
              </small>
            </div>
          </div>

          {tab === 'teaching' && (
            <>
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.45fr_1fr]">
                <Card tone="mint" className="p-[18px]">
                  <h2 className="mb-3 text-base font-extrabold">
                    Hoạt động giảng dạy
                  </h2>
                  {teachingStacked.length === 0 ? (
                    <EmptyState
                      framed={false}
                      title="Chưa có dữ liệu buổi dạy"
                      description="Không có buổi học nào trong tháng đã chọn."
                    />
                  ) : (
                    <StackedBarChart data={teachingStacked} />
                  )}
                </Card>

                <Card className="p-[18px]">
                  <h2 className="mb-3 text-base font-extrabold">
                    Tỉ lệ trạng thái buổi học
                  </h2>
                  <DonutChart
                    centerLabel="Tổng buổi"
                    slices={[
                      { label: 'Đã dạy', value: taughtCount, color: '#98ece0' },
                      { label: 'Nghỉ học', value: absentCount, color: '#f7b2c4' },
                      { label: 'Chờ dạy', value: pendingCount, color: '#f9d959' },
                      { label: 'Đã hủy', value: cancelledCount, color: '#e7e2e9' },
                    ]}
                  />
                </Card>
              </div>

              <DataTable
                caption="Tổng hợp buổi học theo từng học sinh"
                rows={teachingRows}
                rowKey={(row) => row.id}
                columns={[
                  {
                    key: 'name',
                    header: 'Học sinh',
                    render: (row) => <span className="font-bold">{row.name}</span>,
                  },
                  { key: 'taught', header: 'Đã dạy', render: (row) => row.taught },
                  { key: 'absent', header: 'Nghỉ', render: (row) => row.absent },
                  { key: 'cancelled', header: 'Hủy', render: (row) => row.cancelled },
                  { key: 'pending', header: 'Chờ dạy', render: (row) => row.pending },
                  {
                    key: 'total',
                    header: 'Tổng buổi',
                    render: (row) => <span className="font-extrabold">{row.total}</span>,
                  },
                ]}
                emptyState={
                  <EmptyState
                    framed={false}
                    title="Chưa có dữ liệu học sinh"
                    description="Không có học sinh nào khớp bộ lọc."
                  />
                }
              />
            </>
          )}

          {tab === 'fees' && (
            <>
              <Card tone="mint" className="p-[18px]">
                <h2 className="mb-3 text-base font-extrabold">
                  Đối chiếu Phí dự kiến vs Phí đã chốt
                </h2>
                {feesGrouped.length === 0 ? (
                  <EmptyState
                    framed={false}
                    title="Chưa có dữ liệu học phí"
                    description="Chưa có khoản học phí nào phát sinh trong kỳ này."
                  />
                ) : (
                  <GroupedBarChart
                    data={feesGrouped}
                    firstLabel="Phí dự kiến"
                    secondLabel="Phí đã chốt"
                  />
                )}
              </Card>

              <DataTable
                caption="Chi tiết học phí theo học sinh"
                rows={tuitionItems}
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
                    key: 'draft',
                    header: 'Phí dự kiến',
                    render: (row) =>
                      formatVnd(row.status === 'FINALIZED' ? 0 : row.total_due),
                  },
                  {
                    key: 'finalized',
                    header: 'Phí đã chốt',
                    render: (row) =>
                      formatVnd(row.status === 'FINALIZED' ? row.total_due : 0),
                  },
                  {
                    key: 'adj',
                    header: 'Điều chỉnh',
                    render: (row) => formatVnd(row.adjustment_total),
                  },
                  {
                    key: 'total',
                    header: 'Tổng cộng',
                    render: (row) => (
                      <span className="font-extrabold tabular-nums">
                        {formatVnd(row.total_due)}
                      </span>
                    ),
                  },
                ]}
                emptyState={
                  <EmptyState
                    framed={false}
                    title="Chưa có học phí"
                    description="Không có dữ liệu học phí trong kỳ đã chọn."
                  />
                }
              />
            </>
          )}

          {tab === 'income' && (
            <>
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.45fr_1fr]">
                <Card tone="mint" className="p-[18px]">
                  <h2 className="mb-3 text-base font-extrabold">
                    Dòng tiền thực thu
                  </h2>
                  {incomeSeries.length === 0 ? (
                    <EmptyState
                      framed={false}
                      title="Chưa có giao dịch thực thu"
                      description="Chưa ghi nhận khoản thanh toán nào trong tháng này."
                    />
                  ) : (
                    <AreaLineChart data={incomeSeries} />
                  )}
                </Card>

                <Card className="p-[18px]">
                  <h2 className="mb-3 text-base font-extrabold">
                    Cơ cấu phương thức thanh toán
                  </h2>
                  <DonutChart
                    centerLabel="Giao dịch"
                    slices={paymentMethodSlices}
                  />
                </Card>
              </div>

              <DataTable
                caption="Danh sách giao dịch thực thu trong tháng"
                rows={payments}
                rowKey={(row) => row.id}
                columns={[
                  {
                    key: 'date',
                    header: 'Ngày nhận',
                    render: (row) => <span className="font-bold">{row.received_date}</span>,
                  },
                  {
                    key: 'student',
                    header: 'Học sinh',
                    render: (row) => row.student_name ?? 'Học sinh',
                  },
                  {
                    key: 'method',
                    header: 'Phương thức',
                    render: (row) =>
                      row.method ? (METHOD_LABELS[row.method] ?? row.method) : '—',
                  },
                  {
                    key: 'amount',
                    header: 'Thực thu',
                    render: (row) => (
                      <span className="font-extrabold tabular-nums">
                        {formatVnd(row.amount)}
                      </span>
                    ),
                  },
                ]}
                emptyState={
                  <EmptyState
                    framed={false}
                    title="Chưa có giao dịch"
                    description="Không có khoản thu nào trong tháng này."
                  />
                }
              />
            </>
          )}

          {tab === 'debt' && (
            <>
              <Card tone="mint" className="p-[18px]">
                <h2 className="mb-3 text-base font-extrabold">
                  Tiến độ thanh toán & Công nợ theo học sinh
                </h2>
                {debtBars.length === 0 ? (
                  <EmptyState
                    framed={false}
                    title="Chưa có dữ liệu công nợ"
                    description="Chưa có bảng học phí nào được chốt."
                  />
                ) : (
                  <HorizontalDebtChart items={debtBars} />
                )}
              </Card>

              <DataTable
                caption="Chi tiết công nợ theo kỳ gốc"
                rows={debts}
                rowKey={(row) => row.statement_id}
                columns={[
                  {
                    key: 'student',
                    header: 'Học sinh',
                    render: (row) => <span className="font-bold">{row.student_name}</span>,
                  },
                  {
                    key: 'period',
                    header: 'Kỳ gốc',
                    render: (row) => `Kỳ ${row.period_label}`,
                  },
                  {
                    key: 'total',
                    header: 'Phải thu',
                    render: (row) => formatVnd(row.total_due),
                  },
                  {
                    key: 'paid',
                    header: 'Đã trả',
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
                    key: 'overdue',
                    header: 'Quá hạn',
                    render: (row) =>
                      row.is_overdue ? <Badge tone="pink">Quá hạn</Badge> : '—',
                  },
                ]}
                emptyState={
                  <EmptyState
                    framed={false}
                    title="Không có công nợ"
                    description="Tất cả các khoản đã chốt đều đã thu đủ."
                  />
                }
              />
            </>
          )}
        </>
      )}
    </div>
  );
}
