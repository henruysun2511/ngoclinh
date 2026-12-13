import { HttpStatus } from '@nestjs/common';
import { AppError } from '../../../common/errors/app.error';
import { DEFAULT_TIMEZONE } from '../../settings/constants/settings.constant';
import {
  TASK_TRANSITIONS,
  TaskDueKind,
  TaskReminderKind,
  TaskStatus,
} from '../constants/tasks.constant';
import { TaskReminderInput } from '../dto/request/tasks.dto';

export function taskError(
  message: string,
  code = 'TASKS_INVALID_INPUT',
  statusCode = HttpStatus.BAD_REQUEST,
): never {
  throw new AppError({ code, message, statusCode });
}

export function localTaskDate(date = new Date()): string {
  return date.toLocaleDateString('en-CA', { timeZone: DEFAULT_TIMEZONE });
}

export function resolveTaskDue(
  kind: TaskDueKind,
  date?: string | null,
  instant?: string | Date | null,
) {
  if (kind === TaskDueKind.NONE)
    return { due_kind: kind, due_date: null, due_at: null };
  if (kind === TaskDueKind.DATE) {
    const parsed = date ? new Date(`${date}T00:00:00Z`) : null;
    if (
      !date ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
      !parsed ||
      !Number.isFinite(parsed.getTime()) ||
      parsed.toISOString().slice(0, 10) !== date
    )
      taskError('Ngày hết hạn không hợp lệ.');
    return {
      due_kind: kind,
      due_date: date,
      due_at: new Date(`${date}T23:59:59.999+07:00`),
    };
  }
  if (
    kind !== TaskDueKind.DATETIME ||
    !instant ||
    !Number.isFinite(new Date(instant).getTime())
  )
    taskError('Vui lòng chọn thời điểm hết hạn.');
  const due_at = new Date(instant);
  return { due_kind: kind, due_date: localTaskDate(due_at), due_at };
}

export function assertTaskTransition(
  from: TaskStatus,
  to: TaskStatus,
  reason?: string,
): void {
  if (from === to) return;
  if (!TASK_TRANSITIONS[from].includes(to))
    taskError('Không thể chuyển sang trạng thái này.', 'TASKS_INVALID_STATUS');
  if (
    (to === TaskStatus.PAUSED ||
      to === TaskStatus.CANCELLED ||
      from === TaskStatus.DONE) &&
    !reason?.trim()
  )
    taskError('Vui lòng nhập lý do thay đổi trạng thái.');
}

export function resolveTaskReminder(
  input: TaskReminderInput,
  dueAt: Date | null,
  now = new Date(),
) {
  const offset = input.offset_minutes;
  if (input.kind === TaskReminderKind.BEFORE_DUE && (!dueAt || offset == null))
    taskError('Nhắc trước hạn cần có thời hạn và khoảng nhắc.');
  if (input.kind === TaskReminderKind.AT && !input.remind_at)
    taskError('Vui lòng chọn thời điểm nhắc.');
  const scheduled_at =
    input.kind === TaskReminderKind.BEFORE_DUE
      ? new Date(dueAt!.getTime() - offset! * 60000)
      : new Date(input.remind_at!);
  if (!Number.isFinite(scheduled_at.getTime()) || scheduled_at <= now)
    taskError(
      'Thời điểm nhắc phải ở tương lai. Hãy chọn lại hoặc tắt nhắc nhở.',
      'TASKS_REMINDER_IN_PAST',
    );
  return {
    kind: input.kind,
    offset_minutes: input.kind === TaskReminderKind.BEFORE_DUE ? offset! : null,
    remind_at: input.kind === TaskReminderKind.AT ? scheduled_at : null,
    scheduled_at,
  };
}
