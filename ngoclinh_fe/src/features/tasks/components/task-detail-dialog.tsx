'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  ArrowRight,
  Bell,
  CalendarClock,
  Check,
  History,
  Pencil,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '@/components/common/states';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import {
  formatHcmDateVi,
  toHcmTimeHm,
} from '@/features/schedule/components/lesson-status-badge';
import { LessonDetailDialog } from '@/features/schedule/components/lesson-dialogs';
import { extractErrorMessage } from '@/lib/api-error';
import {
  useDeleteTaskMutation,
  useTaskDetailQuery,
  useTaskHistoryQuery,
  useUpdateTaskMutation,
} from '../queries/useTasksQuery';
import { TaskFormDialog } from './task-form-dialog';
import {
  TASK_CATEGORIES,
  TASK_TRANSITIONS,
  TaskPriorityBadge,
  TaskStatusBadge,
} from './task-meta';
import { TaskStatusDialog } from './task-status-dialog';

const HISTORY_LABELS: Record<string, string> = {
  CREATE: 'Tạo công việc',
  UPDATE: 'Cập nhật công việc',
  STATUS: 'Đổi trạng thái',
  DELETE: 'Xóa công việc',
};

export function TaskDetailDialog({
  taskId,
  onClose,
}: {
  taskId: string;
  onClose: () => void;
}) {
  const query = useTaskDetailQuery(taskId);
  const task = query.data;
  const [editOpen, setEditOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [lessonOpen, setLessonOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [error, setError] = useState('');
  const [pendingCheck, setPendingCheck] = useState<{
    id: string;
    checked: boolean;
  } | null>(null);
  const [historyPage, setHistoryPage] = useState(1);
  const history = useTaskHistoryQuery(historyOpen ? taskId : '', historyPage);
  const update = useUpdateTaskMutation();
  const remove = useDeleteTaskMutation();
  const busy = update.isPending || remove.isPending;

  async function toggleChecklist(id: string, checked: boolean) {
    if (!task) return;
    setPendingCheck({ id, checked });
    try {
      await update.mutateAsync({
        id: task.id,
        input: {
          row_version: task.row_version,
          checklist: task.checklist.map((item) => ({
            id: item.id,
            content: item.content,
            is_done: item.id === id ? checked : item.is_done,
          })),
        },
      });
      setError('');
    } catch (failure) {
      setError(extractErrorMessage(failure));
    } finally {
      setPendingCheck(null);
    }
  }

  return (
    <>
      <Dialog
        open
        onOpenChange={(open) => {
          if (!open && !busy) onClose();
        }}
        title={task?.title ?? 'Chi tiết công việc'}
        code="SỔ CÔNG VIỆC"
        wide
      >
        {query.isError ? (
          <ErrorState
            framed={false}
            message="Không tìm thấy hoặc không thể tải công việc. Công việc có thể đã bị xóa."
            onRetry={() => query.refetch()}
          />
        ) : !task ? (
          <LoadingState label="Đang mở công việc…" />
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-border pb-4">
              <div className="flex flex-wrap gap-2">
                <TaskStatusBadge status={task.status} />
                <TaskPriorityBadge priority={task.priority} />
                {task.is_overdue && <Badge tone="pink">Quá hạn</Badge>}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setEditOpen(true)}
                >
                  <Pencil />
                  Chỉnh sửa
                </Button>
                {TASK_TRANSITIONS[task.status].length > 0 && (
                  <Button size="sm" onClick={() => setStatusOpen(true)}>
                    <RefreshCw />
                    {task.status === 'DONE' ? 'Mở lại' : 'Đổi trạng thái'}
                  </Button>
                )}
              </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_240px]">
              <div className="min-w-0 space-y-5">
                <div>
                  <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Ghi chú
                  </h3>
                  <p className="whitespace-pre-wrap break-words text-sm leading-7">
                    {task.description || 'Chưa có mô tả cho công việc này.'}
                  </p>
                </div>
                <div className="border-2 border-border bg-background p-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <h3 className="font-bold">Checklist</h3>
                    <span className="text-xs tabular-nums">
                      {task.checklist_total
                        ? `${task.checklist_done}/${task.checklist_total} · ${Math.round((task.checklist_done / task.checklist_total) * 100)}%`
                        : 'Không có checklist'}
                    </span>
                  </div>
                  {task.checklist_total > 0 && (
                    <div className="mb-3 h-2 overflow-hidden rounded-full border border-border bg-white">
                      <div
                        className="h-full bg-mint transition-[width]"
                        style={{
                          width: `${(task.checklist_done / task.checklist_total) * 100}%`,
                        }}
                      />
                    </div>
                  )}
                  <div className="space-y-2">
                    {task.checklist.map((item) => (
                      <label
                        key={item.id}
                        className="flex items-start gap-3 text-sm"
                      >
                        <input
                          type="checkbox"
                          checked={
                            pendingCheck?.id === item.id
                              ? pendingCheck.checked
                              : item.is_done
                          }
                          disabled={update.isPending || query.isFetching}
                          onChange={(event) =>
                            void toggleChecklist(item.id, event.target.checked)
                          }
                          className="mt-1 size-4 shrink-0 accent-[var(--pink-strong)]"
                        />
                        <span
                          className={
                            item.is_done
                              ? 'break-words text-muted-foreground line-through'
                              : 'break-words'
                          }
                        >
                          {item.content}
                        </span>
                      </label>
                    ))}
                  </div>
                  {task.checklist_total > 0 &&
                    task.checklist_done === task.checklist_total &&
                    task.status !== 'DONE' &&
                    task.status !== 'CANCELLED' && (
                      <p className="mt-3 text-xs font-bold text-pink-strong">
                        Checklist đã xong! Bạn có thể chuyển công việc sang Hoàn
                        thành.
                      </p>
                    )}
                </div>
                <section>
                  <h3 className="mb-2 flex items-center gap-2 text-sm font-bold">
                    <Bell className="size-4" />
                    Nhắc nhở
                  </h3>
                  {task.reminders.length ? (
                    <ul className="space-y-2 text-xs">
                      {task.reminders.map((item) => (
                        <li
                          key={item.id}
                          className="flex flex-wrap justify-between gap-2 border-b border-dashed border-border/25 pb-2"
                        >
                          <span>
                            {formatHcmDateVi(item.scheduled_at)} ·{' '}
                            {toHcmTimeHm(item.scheduled_at)}
                          </span>
                          <span className="font-bold">
                            {item.status === 'SENT'
                              ? 'Đã nhắc'
                              : item.status === 'PENDING'
                                ? 'Đang chờ'
                                : 'Đã dừng'}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Chưa bật nhắc nhở cho công việc này.
                    </p>
                  )}
                </section>
              </div>
              <aside className="space-y-4 border-2 border-border bg-primary/10 p-4 text-xs">
                <div>
                  <p className="mb-1 font-bold text-muted-foreground">
                    Danh mục
                  </p>
                  <p>
                    {
                      TASK_CATEGORIES.find(
                        (item) => item.value === task.category,
                      )?.label
                    }
                  </p>
                </div>
                <div>
                  <p className="mb-1 flex items-center gap-1 font-bold text-muted-foreground">
                    <CalendarClock className="size-3.5" />
                    Thời hạn
                  </p>
                  <p>
                    {task.due_date
                      ? `${formatHcmDateVi(task.due_date)}${task.due_kind === 'DATETIME' && task.due_at ? ` · ${toHcmTimeHm(task.due_at)}` : ' · Hết ngày'}`
                      : 'Chưa đặt hạn'}
                  </p>
                  {task.start_date && (
                    <p className="mt-2">
                      Bắt đầu: {formatHcmDateVi(task.start_date)}
                    </p>
                  )}
                </div>
                {task.student_id && (
                  <div>
                    <p className="mb-1 font-bold text-muted-foreground">
                      Học sinh liên quan
                    </p>
                    <Link
                      href={`/students/${task.student_id}`}
                      className="inline-flex items-center gap-1 font-bold underline"
                    >
                      {task.student_name ?? 'Hồ sơ học sinh'}
                      <ArrowRight className="size-3" />
                    </Link>
                  </div>
                )}
                {task.lesson && (
                  <div>
                    <p className="mb-1 font-bold text-muted-foreground">
                      Buổi học liên quan
                    </p>
                    <button
                      type="button"
                      onClick={() => setLessonOpen(true)}
                      className="text-left font-bold underline"
                    >
                      {formatHcmDateVi(task.lesson.start_at)} ·{' '}
                      {toHcmTimeHm(task.lesson.start_at)}
                    </button>
                    {task.lesson.status === 'CANCELLED' && (
                      <p className="mt-1 text-destructive">
                        Buổi học đã hủy. Công việc vẫn được giữ.
                      </p>
                    )}
                  </div>
                )}
                <div className="border-t border-border/20 pt-3">
                  <p>
                    Nguồn: {task.source === 'MANUAL' ? 'Tự tạo' : 'Hệ thống'}
                  </p>
                  <p className="mt-2">
                    Tạo: {formatHcmDateVi(task.created_at)}
                  </p>
                  {task.completed_at && (
                    <p className="mt-2 flex items-center gap-1">
                      <Check className="size-3" />
                      Xong: {formatHcmDateVi(task.completed_at)}
                    </p>
                  )}
                </div>
              </aside>
            </div>
            {error && (
              <div
                role="alert"
                className="border-2 border-destructive p-3 text-sm text-destructive"
              >
                {error}
                <Button
                  size="sm"
                  variant="secondary"
                  className="ml-2"
                  onClick={() => {
                    void query.refetch();
                    setError('');
                  }}
                >
                  Tải lại dữ liệu
                </Button>
              </div>
            )}
            <div className="flex flex-wrap justify-between gap-2 border-t-2 border-border pt-3">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setHistoryOpen(!historyOpen)}
              >
                <History />
                {historyOpen ? 'Ẩn lịch sử' : 'Lịch sử thay đổi'}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="text-destructive"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2 />
                Xóa công việc
              </Button>
            </div>
            {historyOpen && (
              <div className="space-y-3">
                {history.isError ? (
                  <ErrorState
                    framed={false}
                    message="Không tải được lịch sử."
                    onRetry={() => history.refetch()}
                  />
                ) : history.isLoading ? (
                  <LoadingState label="Đang tải lịch sử…" />
                ) : !history.data?.items.length ? (
                  <EmptyState
                    framed={false}
                    title="Chưa có lịch sử"
                    description="Các thay đổi sẽ xuất hiện tại đây."
                  />
                ) : (
                  <>
                    {history.data.items.map((item) => (
                      <div
                        key={item.id}
                        className="border-l-[3px] border-pink bg-background p-3 text-xs"
                      >
                        <div className="flex flex-wrap justify-between gap-2">
                          <b>
                            {HISTORY_LABELS[item.change_type] ??
                              item.change_type}
                          </b>
                          <span>
                            {formatHcmDateVi(item.created_at)} ·{' '}
                            {toHcmTimeHm(item.created_at)}
                          </span>
                        </div>
                        {item.change_type === 'STATUS' && (
                          <p className="mt-1">
                            {String(item.before_data?.status ?? '')} →{' '}
                            {String(item.after_data.status ?? '')}
                          </p>
                        )}
                        {item.reason && (
                          <p className="mt-1">Lý do: {item.reason}</p>
                        )}
                      </div>
                    ))}
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={historyPage <= 1}
                        onClick={() => setHistoryPage(historyPage - 1)}
                      >
                        Trước
                      </Button>
                      <span className="text-xs">Trang {historyPage}</span>
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={historyPage * 10 >= history.data.total}
                        onClick={() => setHistoryPage(historyPage + 1)}
                      >
                        Sau
                      </Button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </Dialog>
      {task && editOpen && (
        <TaskFormDialog
          key={task.id}
          task={task}
          onClose={() => setEditOpen(false)}
        />
      )}
      {task && statusOpen && (
        <TaskStatusDialog task={task} onClose={() => setStatusOpen(false)} />
      )}
      {task?.lesson_id && lessonOpen && (
        <LessonDetailDialog
          lessonId={task.lesson_id}
          onClose={() => setLessonOpen(false)}
        />
      )}
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Xóa công việc này?"
        description="Công việc sẽ được xóa khỏi sổ và dừng nhắc nhở. Học sinh, buổi học và dữ liệu liên quan vẫn được giữ."
        loading={remove.isPending}
        confirmLabel="Xóa công việc"
        onConfirm={() => {
          if (task)
            void remove
              .mutateAsync({ id: task.id, row_version: task.row_version })
              .then(onClose)
              .catch((failure) => {
                setDeleteOpen(false);
                setError(extractErrorMessage(failure));
              });
        }}
      />
    </>
  );
}
