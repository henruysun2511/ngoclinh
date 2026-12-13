import {
  TaskDueKind,
  TaskReminderKind,
  TaskStatus,
} from '@/modules/tasks/constants/tasks.constant';
import {
  assertTaskTransition,
  resolveTaskDue,
  resolveTaskReminder,
} from '@/modules/tasks/services/task-rules';
import {
  CreateTaskDto,
  UpdateTaskDto,
} from '@/modules/tasks/dto/request/tasks.dto';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { randomUUID } from 'crypto';

describe('Task domain rules', () => {
  it('keeps a date-only deadline until the end of the Vietnam day', () => {
    expect(
      resolveTaskDue(TaskDueKind.DATE, '2028-02-29').due_at?.toISOString(),
    ).toBe('2028-02-29T16:59:59.999Z');
    expect(() => resolveTaskDue(TaskDueKind.DATE, '2027-02-29')).toThrow();
    expect(() => resolveTaskDue(TaskDueKind.DATE, 'invalid')).toThrow();
  });
  it('derives the local date of an instant and clears undated deadlines', () => {
    expect(
      resolveTaskDue(TaskDueKind.DATETIME, null, '2027-01-01T18:00:00Z')
        .due_date,
    ).toBe('2027-01-02');
    expect(resolveTaskDue(TaskDueKind.NONE)).toEqual({
      due_kind: 'NONE',
      due_date: null,
      due_at: null,
    });
  });
  it('requires reasons for pausing, cancellation and reopening, never reopens cancellation', () => {
    expect(() =>
      assertTaskTransition(TaskStatus.TODO, TaskStatus.PAUSED),
    ).toThrow();
    expect(() =>
      assertTaskTransition(TaskStatus.DONE, TaskStatus.TODO),
    ).toThrow();
    expect(() =>
      assertTaskTransition(TaskStatus.CANCELLED, TaskStatus.TODO, 'again'),
    ).toThrow();
    expect(() =>
      assertTaskTransition(
        TaskStatus.DONE,
        TaskStatus.IN_PROGRESS,
        'More work',
      ),
    ).not.toThrow();
    expect(() =>
      assertTaskTransition(TaskStatus.PAUSED, TaskStatus.DONE),
    ).toThrow();
  });
  it('requires a due date for relative reminders and rejects elapsed reminder times', () => {
    expect(() =>
      resolveTaskReminder(
        { kind: TaskReminderKind.BEFORE_DUE, offset_minutes: 30 },
        null,
      ),
    ).toThrow();
    const now = new Date('2027-01-01T00:00:00Z');
    expect(
      resolveTaskReminder(
        { kind: TaskReminderKind.BEFORE_DUE, offset_minutes: 30 },
        new Date('2027-01-01T01:00:00Z'),
        now,
      ).scheduled_at.toISOString(),
    ).toBe('2027-01-01T00:30:00.000Z');
    expect(() =>
      resolveTaskReminder(
        { kind: TaskReminderKind.AT, remind_at: now.toISOString() },
        null,
        now,
      ),
    ).toThrow();
  });
  it('validates nested checklist and limits at the HTTP boundary', async () => {
    const bad = plainToInstance(CreateTaskDto, {
      request_key: randomUUID(),
      title: 'Example',
      checklist: [{ content: '   ', is_done: 'yes' }],
    });
    expect(
      (await validate(bad)).some((item) => item.property === 'checklist'),
    ).toBe(true);
    const empty = plainToInstance(UpdateTaskDto, {
      row_version: 0,
      due_at: '2027-01-01T18:00:00',
    });
    expect((await validate(empty)).map((item) => item.property)).toEqual(
      expect.arrayContaining(['row_version', 'due_at']),
    );
  });
});
