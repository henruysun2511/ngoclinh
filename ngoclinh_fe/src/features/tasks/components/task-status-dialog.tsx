'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Textarea } from '@/components/ui/input';
import { SelectDropdown } from '@/components/ui/select';
import { extractErrorMessage } from '@/lib/api-error';
import { useTaskStatusMutation } from '../queries/useTasksQuery';
import type { TaskItem, TaskStatus } from '../types/tasks.types';
import { TASK_STATUSES, TASK_TRANSITIONS } from './task-meta';

export function TaskStatusDialog({
  task,
  target,
  onClose,
}: {
  task: TaskItem;
  target?: TaskStatus;
  onClose: () => void;
}) {
  const [status, setStatus] = useState<TaskStatus>(
    target ?? TASK_TRANSITIONS[task.status][0] ?? task.status,
  );
  const [reason, setReason] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState('');
  const mutation = useTaskStatusMutation();
  const needsReason =
    task.status === 'DONE' || status === 'PAUSED' || status === 'CANCELLED';
  const incomplete =
    status === 'DONE' && task.checklist_done < task.checklist_total;
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    try {
      await mutation.mutateAsync({
        id: task.id,
        row_version: task.row_version,
        status,
        reason: reason.trim() || undefined,
        confirm_incomplete: confirmed,
      });
      onClose();
    } catch (failure) {
      setError(extractErrorMessage(failure));
    }
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !mutation.isPending) onClose();
      }}
      title={
        task.status === 'DONE' ? 'Mở lại công việc' : 'Cập nhật trạng thái'
      }
      description={task.title}
      code="SỔ CÔNG VIỆC"
      footer={
        <>
          <Button
            variant="secondary"
            disabled={mutation.isPending}
            onClick={onClose}
          >
            Quay lại
          </Button>
          <Button
            type="submit"
            form="task-status-form"
            disabled={incomplete && !confirmed}
            loading={mutation.isPending}
          >
            Lưu trạng thái
          </Button>
        </>
      }
    >
      <form id="task-status-form" onSubmit={submit} className="space-y-4">
        <Field id="task-next-status" label="Chuyển sang">
          <SelectDropdown
            id="task-next-status"
            value={status}
            onChange={(value) => {
              setStatus(value as TaskStatus);
              setConfirmed(false);
            }}
            options={TASK_STATUSES.filter((item) =>
              TASK_TRANSITIONS[task.status].includes(item.value),
            )}
          />
        </Field>
        {needsReason && (
          <Field id="task-status-reason" label="Lý do">
            <Textarea
              id="task-status-reason"
              required
              maxLength={1000}
              rows={3}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder="Ghi lại lý do để dễ theo dõi sau này…"
            />
          </Field>
        )}
        {incomplete && (
          <label className="flex items-start gap-3 border-2 border-border bg-primary/20 p-3 text-sm">
            <input
              className="mt-1 size-4 shrink-0 accent-[var(--pink-strong)]"
              type="checkbox"
              checked={confirmed}
              onChange={(event) => setConfirmed(event.target.checked)}
            />
            <span>
              Checklist còn {task.checklist_total - task.checklist_done} mục
              chưa xong. Tôi vẫn muốn hoàn thành công việc này.
            </span>
          </label>
        )}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
      </form>
    </Dialog>
  );
}
