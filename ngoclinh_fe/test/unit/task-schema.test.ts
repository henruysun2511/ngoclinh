import { describe, expect, it } from 'vitest';
import { taskFormSchema } from '@/features/tasks/schemas/task.schema';

const valid = {
  title: 'Soạn giáo án',
  description: '',
  status: 'TODO',
  priority: 'MEDIUM',
  category: 'TEACHING',
  start_date: '',
  due_kind: 'NONE',
  due_date: '',
  due_time: '',
  student_id: '',
  lesson_id: '',
  checklist: [],
};
describe('Task form validation', () => {
  it('accepts undated personal work with no linked student', () =>
    expect(taskFormSchema.safeParse(valid).success).toBe(true));
  it('rejects empty names and names over the agreed limit', () => {
    expect(taskFormSchema.safeParse({ ...valid, title: '   ' }).success).toBe(
      false,
    );
    expect(
      taskFormSchema.safeParse({ ...valid, title: 'x'.repeat(151) }).success,
    ).toBe(false);
  });
  it('requires the correct date/time fields and a valid start/end relationship', () => {
    expect(
      taskFormSchema.safeParse({ ...valid, due_kind: 'DATE' }).success,
    ).toBe(false);
    expect(
      taskFormSchema.safeParse({
        ...valid,
        due_kind: 'DATETIME',
        due_date: '2027-01-01',
      }).success,
    ).toBe(false);
    expect(
      taskFormSchema.safeParse({
        ...valid,
        due_kind: 'DATE',
        due_date: '2027-01-01',
        start_date: '2027-01-02',
      }).success,
    ).toBe(false);
  });
  it('validates checklist content without coupling checklist completion to task status', () => {
    expect(
      taskFormSchema.safeParse({
        ...valid,
        checklist: [{ content: '', is_done: false }],
      }).success,
    ).toBe(false);
    expect(
      taskFormSchema.safeParse({
        ...valid,
        checklist: [{ content: 'Đã chuẩn bị', is_done: true }],
      }).success,
    ).toBe(true);
  });
});
