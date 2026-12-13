import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NotificationActionDialog } from '@/features/notifications/components/notification-action-dialog';
import { NotificationsView } from '@/features/notifications/components/notifications-view';
import { notificationsService } from '@/features/notifications/services/notifications.service';
import { paymentsService } from '@/features/payments/services/payments.service';
import { tuitionService } from '@/features/tuition/services/tuition.service';
import type { NotificationItem } from '@/features/notifications/types/notifications.types';

vi.mock('@/features/notifications/services/notifications.service', () => ({
  notificationsService: {
    listNotifications: vi.fn(),
    markAsRead: vi.fn(),
    markAllAsRead: vi.fn(),
    syncReminders: vi.fn(),
  },
}));
vi.mock('@/features/payments/services/payments.service', () => ({
  paymentsService: { getDebt: vi.fn() },
}));
vi.mock('@/features/tuition/services/tuition.service', () => ({
  tuitionService: { getSummary: vi.fn(), getStudentPeriodDetail: vi.fn() },
}));
vi.mock('@/features/schedule/components/lesson-dialogs', () => ({
  LessonDetailDialog: ({ lessonId }: { lessonId: string }) => (
    <div role="dialog">Buổi học {lessonId}</div>
  ),
}));
vi.mock('@/features/payments/components/payment-dialogs', () => ({
  CreatePaymentDialog: ({
    defaultDebt,
  }: {
    defaultDebt: { statement_id: string };
  }) => <div role="dialog">Thanh toán {defaultDebt.statement_id}</div>,
}));
vi.mock('@/features/tuition/components/tuition-dialogs', () => ({
  TuitionPreviewDialog: () => <div role="dialog">Xem trước và chốt</div>,
}));
vi.mock('@/features/tasks/components/task-detail-dialog', () => ({
  TaskDetailDialog: ({ taskId }: { taskId: string }) => (
    <div role="dialog">Công việc {taskId}</div>
  ),
}));

const notice = (
  overrides: Partial<NotificationItem> = {},
): NotificationItem => ({
  id: 'notice-1',
  user_id: 'user-1',
  reminder_setting_id: null,
  lesson_id: null,
  period_id: null,
  statement_id: null,
  type: 'BEFORE_LESSON',
  channel: 'IN_APP',
  scheduled_at: '2026-12-13T03:00:00Z',
  status: 'SENT',
  title: 'Thông báo thử nghiệm',
  body: 'Nội dung nhắc nhở',
  sent_at: null,
  read_at: null,
  created_at: '2026-12-13T03:00:00Z',
  target_url: '/schedule',
  ...overrides,
});

function show(ui: React.ReactNode) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>{ui}</QueryClientProvider>,
  );
}

describe('Xử lý thông báo trong dialog', () => {
  beforeEach(() => vi.resetAllMocks());

  it('mở đúng công việc từ thông báo nhắc việc', () => {
    show(
      <NotificationActionDialog
        notification={notice({ type: 'TASK_REMINDER', task_id: 'task-42' })}
        onClose={vi.fn()}
      />,
    );
    expect(screen.getByRole('dialog')).toHaveTextContent('Công việc task-42');
  });

  it.each(['BEFORE_LESSON', 'CONFIRM_LESSON'] as const)(
    'mở đúng buổi học cho %s',
    (type) => {
      show(
        <NotificationActionDialog
          notification={notice({ type, lesson_id: 'lesson-42' })}
          onClose={vi.fn()}
        />,
      );
      expect(screen.getByRole('dialog')).toHaveTextContent('lesson-42');
    },
  );

  it('hiển thị thông báo khi dữ liệu liên quan không còn tồn tại', () => {
    show(
      <NotificationActionDialog notification={notice()} onClose={vi.fn()} />,
    );
    expect(screen.getByRole('dialog')).toHaveTextContent('không còn khả dụng');
  });

  it('tải đúng khoản nợ và mở form thanh toán cho khoản đó', async () => {
    vi.mocked(paymentsService.getDebt).mockResolvedValue({
      statement_id: 'statement-42',
      student_id: 'student-1',
      student_name: 'An',
      period_id: 'period-1',
      period_label: '2026-12',
      due_date: null,
      total_due: 300000,
      paid_amount: 100000,
      balance: 200000,
      payment_status: 'PARTIAL',
      is_overdue: true,
    });
    show(
      <NotificationActionDialog
        notification={notice({ type: 'DEBT', statement_id: 'statement-42' })}
        onClose={vi.fn()}
      />,
    );
    fireEvent.click(
      await screen.findByRole('button', { name: 'Ghi nhận thanh toán' }),
    );
    expect(paymentsService.getDebt).toHaveBeenCalledWith('statement-42');
    expect(screen.getByText('Thanh toán statement-42')).toBeInTheDocument();
  });

  it('không cho thu thêm khoản đã thanh toán đủ', async () => {
    vi.mocked(paymentsService.getDebt).mockResolvedValue({
      statement_id: 'statement-42',
      student_id: 'student-1',
      student_name: 'An',
      period_id: 'period-1',
      period_label: '2026-12',
      due_date: null,
      total_due: 300000,
      paid_amount: 300000,
      balance: 0,
      payment_status: 'PAID',
      is_overdue: false,
    });
    show(
      <NotificationActionDialog
        notification={notice({ type: 'DEBT', statement_id: 'statement-42' })}
        onClose={vi.fn()}
      />,
    );
    expect(
      await screen.findByText('Khoản công nợ này đã được thanh toán đầy đủ.'),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Ghi nhận thanh toán' }),
    ).not.toBeInTheDocument();
  });

  it('hiển thị lỗi tải công nợ và cho thử lại', async () => {
    vi.mocked(paymentsService.getDebt).mockRejectedValue(
      new Error('not found'),
    );
    show(
      <NotificationActionDialog
        notification={notice({ type: 'DEBT', statement_id: 'missing' })}
        onClose={vi.fn()}
      />,
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Không thể tải khoản công nợ',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }));
    await waitFor(() =>
      expect(paymentsService.getDebt).toHaveBeenCalledTimes(2),
    );
  });

  it('tải đúng kỳ học phí và phân trang đầy đủ', async () => {
    vi.mocked(tuitionService.getSummary).mockResolvedValue({
      items: [],
      total: 21,
      page: 1,
      page_size: 20,
    });
    show(
      <NotificationActionDialog
        notification={notice({ type: 'BILLING', period_id: 'period-42' })}
        onClose={vi.fn()}
      />,
    );
    fireEvent.click(await screen.findByRole('button', { name: 'Trang sau' }));
    await waitFor(() =>
      expect(tuitionService.getSummary).toHaveBeenCalledWith({
        period_id: 'period-42',
        page: 2,
        page_size: 20,
      }),
    );
  });

  it('cho xử lý buổi học còn chờ ngay trong kỳ tổng kết', async () => {
    vi.mocked(tuitionService.getSummary).mockResolvedValue({
      items: [
        {
          student_id: 'student-42',
          student_name: 'An',
          period_id: 'period-42',
          period_label: '2026-12',
          statement_id: null,
          status: 'NONE',
          due_date: null,
          closed_at: null,
          taught_count: 0,
          absent_count: 0,
          pending_count: 1,
          lesson_total: 0,
          adjustment_total: 0,
          total_due: 0,
          has_warning: true,
        },
      ],
      total: 1,
      page: 1,
      page_size: 20,
    });
    vi.mocked(tuitionService.getStudentPeriodDetail).mockResolvedValue({
      student: { id: 'student-42', full_name: 'An' },
      period: {
        id: 'period-42',
        user_id: 'user-1',
        billing_setting_id: 'setting-1',
        label: '2026-12',
        period_start: '2026-12-01',
        period_end: '2026-12-31',
        created_at: '2026-12-01',
      },
      statement: null,
      latest_version: null,
      snapshot_items: [],
      adjustments: [],
      lessons: [
        {
          id: 'lesson-42',
          user_id: 'user-1',
          student_id: 'student-42',
          recurring_schedule_id: null,
          source: 'MANUAL',
          status: 'PENDING',
          start_at: '2026-12-12T03:00:00Z',
          end_at: '2026-12-12T04:00:00Z',
          applied_fee: 300000,
          fee_source: 'MANUAL',
          notes: null,
          cancel_reason: null,
          cancelled_at: null,
          cancelled_by: null,
          row_version: 1,
          created_at: '',
          updated_at: '',
          computed_charge: 0,
        },
      ],
      lesson_total: 0,
      adjustment_total: 0,
      total_due: 0,
      pending_count: 1,
      warnings: [],
    });
    show(
      <NotificationActionDialog
        notification={notice({ type: 'BILLING', period_id: 'period-42' })}
        onClose={vi.fn()}
      />,
    );
    fireEvent.click(await screen.findByRole('button', { name: 'Xem học phí' }));
    fireEvent.click(
      await screen.findByRole('button', { name: 'Xử lý buổi học' }),
    );
    expect(tuitionService.getStudentPeriodDetail).toHaveBeenCalledWith(
      'student-42',
      'period-42',
    );
    expect(screen.getByText('Buổi học lesson-42')).toBeInTheDocument();
  });

  it('nút Mở mở dialog và đánh dấu đã đọc ngay tại hộp thư', async () => {
    vi.mocked(notificationsService.listNotifications).mockResolvedValue({
      items: [notice({ lesson_id: 'lesson-42' })],
      total: 1,
      page: 1,
      page_size: 50,
    });
    show(<NotificationsView />);
    const openButton = await screen.findByRole('button', { name: 'Mở' });
    expect(screen.queryByRole('link', { name: 'Mở' })).not.toBeInTheDocument();
    fireEvent.click(openButton);
    expect(screen.getByRole('dialog')).toHaveTextContent('lesson-42');
    await waitFor(() =>
      expect(notificationsService.markAsRead).toHaveBeenCalledWith('notice-1'),
    );
  });
});
