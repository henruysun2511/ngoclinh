'use client';

import { useState } from 'react';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '@/components/common/states';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { CreatePaymentDialog } from '@/features/payments/components/payment-dialogs';
import { useDebtDetailQuery } from '@/features/payments/queries/usePaymentsQuery';
import { LessonDetailDialog } from '@/features/schedule/components/lesson-dialogs';
import {
  formatHcmDateVi,
  toHcmTimeHm,
} from '@/features/schedule/components/lesson-status-badge';
import { formatVnd } from '@/features/students/components/student-status-badge';
import { TuitionPreviewDialog } from '@/features/tuition/components/tuition-dialogs';
import {
  useTuitionDetailQuery,
  useTuitionSummaryQuery,
} from '@/features/tuition/queries/useTuitionQuery';
import type { NotificationItem } from '../types/notifications.types';
import { TaskDetailDialog } from '@/features/tasks/components/task-detail-dialog';

export function NotificationActionDialog({
  notification,
  onClose,
}: {
  notification: NotificationItem;
  onClose: () => void;
}) {
  if (notification.type === 'TASK_REMINDER' && notification.task_id) {
    return <TaskDetailDialog taskId={notification.task_id} onClose={onClose} />;
  }
  if (
    (notification.type === 'BEFORE_LESSON' ||
      notification.type === 'CONFIRM_LESSON') &&
    notification.lesson_id
  ) {
    return (
      <LessonDetailDialog lessonId={notification.lesson_id} onClose={onClose} />
    );
  }
  if (notification.type === 'BILLING' && notification.period_id) {
    return (
      <BillingNotificationDialog
        notification={notification}
        periodId={notification.period_id}
        onClose={onClose}
      />
    );
  }
  if (notification.type === 'DEBT' && notification.statement_id) {
    return (
      <DebtNotificationDialog
        notification={notification}
        statementId={notification.statement_id}
        onClose={onClose}
      />
    );
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={notification.title}
      description={notification.body}
      code="THÔNG BÁO"
    >
      <p className="text-sm text-muted-foreground">
        Dữ liệu liên quan đến thông báo này không còn khả dụng.
      </p>
    </Dialog>
  );
}

function DebtNotificationDialog({
  notification,
  statementId,
  onClose,
}: {
  notification: NotificationItem;
  statementId: string;
  onClose: () => void;
}) {
  const query = useDebtDetailQuery(statementId);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const debt = query.data;

  return (
    <>
      <Dialog
        open
        onOpenChange={(open) => {
          if (!open) onClose();
        }}
        title={notification.title}
        code="CÔNG NỢ"
      >
        {query.isError ? (
          <ErrorState
            framed={false}
            message="Không thể tải khoản công nợ. Khoản này có thể đã bị xóa hoặc không còn khả dụng."
            onRetry={() => query.refetch()}
          />
        ) : !debt ? (
          <LoadingState label="Đang tải công nợ..." />
        ) : (
          <div className="space-y-4">
            <p className="text-sm font-bold">
              {debt.student_name} · Kỳ {debt.period_label}
            </p>
            <dl className="grid grid-cols-2 gap-3 border-2 border-border bg-white p-4 text-sm">
              <dt>Phải thu</dt>
              <dd className="text-right font-bold">
                {formatVnd(debt.total_due)}
              </dd>
              <dt>Đã thu</dt>
              <dd className="text-right font-bold">
                {formatVnd(debt.paid_amount)}
              </dd>
              <dt>Còn nợ</dt>
              <dd className="text-right font-extrabold">
                {formatVnd(debt.balance)}
              </dd>
              <dt>Hạn thanh toán</dt>
              <dd className="text-right">
                {debt.due_date ? formatHcmDateVi(debt.due_date) : '—'}
              </dd>
            </dl>
            {debt.balance > 0 ? (
              <Button onClick={() => setPaymentOpen(true)}>
                Ghi nhận thanh toán
              </Button>
            ) : (
              <p role="status" className="text-sm font-bold">
                Khoản công nợ này đã được thanh toán đầy đủ.
              </p>
            )}
          </div>
        )}
      </Dialog>
      {paymentOpen && debt && (
        <CreatePaymentDialog
          open
          onOpenChange={setPaymentOpen}
          defaultDebt={{ ...debt, closed_at: null }}
        />
      )}
    </>
  );
}

function BillingNotificationDialog({
  notification,
  periodId,
  onClose,
}: {
  notification: NotificationItem;
  periodId: string;
  onClose: () => void;
}) {
  const [page, setPage] = useState(1);
  const [studentId, setStudentId] = useState<string | null>(null);
  const query = useTuitionSummaryQuery({
    period_id: periodId,
    page,
    page_size: 20,
  });
  const data = query.data;

  return (
    <>
      <Dialog
        open
        onOpenChange={(open) => {
          if (!open) onClose();
        }}
        title={notification.title}
        code="TỔNG KẾT HỌC PHÍ"
        wide
      >
        {query.isError ? (
          <ErrorState
            framed={false}
            message="Không thể tải học phí của kỳ này."
            onRetry={() => query.refetch()}
          />
        ) : !data ? (
          <LoadingState label="Đang tải học phí..." />
        ) : data.total === 0 ? (
          <EmptyState
            framed={false}
            title="Không có học phí trong kỳ này"
            description="Hiện không có học sinh cần tổng kết học phí."
          />
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">
              Dữ liệu hiện tại của kỳ học phí. Chọn học sinh để kiểm tra buổi
              học và chốt bảng học phí.
            </p>
            {data.items.map((item) => (
              <div
                key={item.student_id}
                className="flex flex-wrap items-center justify-between gap-3 border-2 border-border bg-white p-3 text-sm"
              >
                <div>
                  <p className="font-bold">{item.student_name}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.status === 'FINALIZED' ? 'Đã chốt' : 'Chưa chốt'} ·{' '}
                    {item.pending_count} buổi chưa xác nhận ·{' '}
                    {formatVnd(item.total_due)}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setStudentId(item.student_id)}
                >
                  Xem học phí
                </Button>
              </div>
            ))}
            <div className="flex items-center justify-end gap-3">
              <Button
                size="sm"
                variant="secondary"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >
                Trang trước
              </Button>
              <span className="text-xs">
                Trang {page} /{' '}
                {Math.max(1, Math.ceil(data.total / data.page_size))}
              </span>
              <Button
                size="sm"
                variant="secondary"
                disabled={page * data.page_size >= data.total}
                onClick={() => setPage(page + 1)}
              >
                Trang sau
              </Button>
            </div>
          </div>
        )}
      </Dialog>
      {studentId && (
        <BillingStudentDialog
          key={studentId}
          studentId={studentId}
          periodId={periodId}
          onClose={() => setStudentId(null)}
        />
      )}
    </>
  );
}

function BillingStudentDialog({
  studentId,
  periodId,
  onClose,
}: {
  studentId: string;
  periodId: string;
  onClose: () => void;
}) {
  const query = useTuitionDetailQuery(studentId, periodId);
  const [lessonId, setLessonId] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const data = query.data;
  const pendingLessons =
    data?.lessons.filter((lesson) => lesson.status === 'PENDING') ?? [];

  return (
    <>
      <Dialog
        open
        onOpenChange={(open) => {
          if (!open) onClose();
        }}
        title={
          data ? `Học phí · ${data.student.full_name}` : 'Học phí học sinh'
        }
        code="KIỂM TRA & CHỐT HỌC PHÍ"
      >
        {query.isError ? (
          <ErrorState
            framed={false}
            message="Không thể tải chi tiết học phí."
            onRetry={() => query.refetch()}
          />
        ) : !data ? (
          <LoadingState label="Đang tải chi tiết học phí..." />
        ) : (
          <div className="space-y-3">
            <p className="text-sm font-bold">
              Kỳ {data.period.label} · {formatVnd(data.total_due)}
            </p>
            {data.warnings.map((warning, index) => (
              <p key={index} className="text-sm text-pink-strong">
                {warning}
              </p>
            ))}
            {pendingLessons.length > 0 && (
              <p className="text-sm">
                Cần xác nhận các buổi học trước khi chốt:
              </p>
            )}
            {pendingLessons.map((lesson) => (
              <div
                key={lesson.id}
                className="flex flex-wrap items-center justify-between gap-2 border-2 border-border bg-white p-3 text-xs"
              >
                <span>
                  {formatHcmDateVi(lesson.start_at)} ·{' '}
                  {toHcmTimeHm(lesson.start_at)}–{toHcmTimeHm(lesson.end_at)}
                </span>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setLessonId(lesson.id)}
                >
                  Xử lý buổi học
                </Button>
              </div>
            ))}
            <Button onClick={() => setPreviewOpen(true)}>
              Xem bảng học phí / chốt
            </Button>
          </div>
        )}
      </Dialog>
      {lessonId && (
        <LessonDetailDialog
          key={lessonId}
          lessonId={lessonId}
          onClose={() => {
            setLessonId(null);
            void query.refetch();
          }}
        />
      )}
      {previewOpen && (
        <TuitionPreviewDialog
          open
          onOpenChange={setPreviewOpen}
          studentId={studentId}
          periodId={periodId}
        />
      )}
    </>
  );
}
