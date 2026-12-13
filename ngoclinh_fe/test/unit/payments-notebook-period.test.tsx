import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PaymentsNotebook } from '@/features/payments/components/payments-notebook';

const mocks = vi.hoisted(() => ({ debts: vi.fn() }));
vi.mock('@/features/tuition/queries/useTuitionQuery', () => ({
  useBillingPeriodsQuery: () => ({
    isSuccess: true,
    isLoading: false,
    isError: false,
    data: [
      {
        id: 'dec',
        label: '2026-12',
        period_start: '2026-12-01',
        period_end: '2026-12-31',
      },
      {
        id: 'nov',
        label: '2026-11',
        period_start: '2026-11-01',
        period_end: '2026-11-30',
      },
    ],
  }),
}));
vi.mock('@/features/payments/queries/usePaymentsQuery', () => ({
  useDebtsQuery: mocks.debts,
  useDebtDetailQuery: vi.fn(),
}));

describe('Payment notebook default period', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-13T03:00:00Z'));
    mocks.debts.mockReset();
    mocks.debts.mockImplementation((params: { period_id?: string }) => {
      const hasData = !params.period_id || params.period_id === 'nov';
      return {
        isSuccess: true,
        isLoading: false,
        isPending: false,
        isError: false,
        data: {
          items: hasData
            ? [
                {
                  statement_id: 'statement-1',
                  period_id: 'nov',
                  period_label: '2026-11',
                  student_id: 'student-1',
                  student_name: 'Học sinh tháng 11',
                  total_due: 600000,
                  paid_amount: 0,
                  balance: 600000,
                  payment_status: 'UNPAID',
                  due_date: '2026-12-01',
                },
              ]
            : [],
          total: hasData ? 1 : 0,
          page: 1,
          page_size: 15,
          summary: {
            total_due: hasData ? 600000 : 0,
            total_paid: 0,
            total_balance: hasData ? 600000 : 0,
            collectible_count: hasData ? 1 : 0,
            fully_paid_count: 0,
            outstanding_count: hasData ? 1 : 0,
            partial_count: 0,
            overdue_count: 0,
          },
        },
      };
    });
  });
  afterEach(() => vi.useRealTimers());

  it('opens November with finalized fees instead of the empty current December period', () => {
    render(
      <PaymentsNotebook
        onCollect={vi.fn()}
        onCreate={vi.fn()}
        onViewPayments={vi.fn()}
      />,
    );
    expect(screen.getByLabelText('Kỳ học phí')).toHaveTextContent('Kỳ 2026-11');
    expect(
      screen.getByRole('button', { name: 'Thu học phí: Học sinh tháng 11' }),
    ).toBeInTheDocument();
    expect(mocks.debts).toHaveBeenCalledWith(
      expect.objectContaining({ period_id: 'nov' }),
      true,
    );
  });

  it('respects explicitly selected empty periods and offers a return to the populated period', () => {
    render(
      <PaymentsNotebook
        onCollect={vi.fn()}
        onCreate={vi.fn()}
        onViewPayments={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByLabelText('Kỳ học phí'));
    fireEvent.click(screen.getByRole('button', { name: 'Kỳ 2026-12' }));
    expect(
      screen.getByText('Kỳ 2026-12 chưa có bảng học phí đã chốt.'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Xem và chốt học phí' }),
    ).toHaveAttribute('href', '/tuition');
    fireEvent.click(
      screen.getByRole('button', { name: 'Mở kỳ 2026-11 có dữ liệu' }),
    );
    expect(
      screen.getByRole('button', { name: 'Thu học phí: Học sinh tháng 11' }),
    ).toBeInTheDocument();
  });
});
