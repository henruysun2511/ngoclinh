export const HABIT_DAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'] as const;

export const WEEKDAYS_VI = [
  'Chủ nhật',
  'Thứ 2',
  'Thứ 3',
  'Thứ 4',
  'Thứ 5',
  'Thứ 6',
  'Thứ 7',
] as const;

export const SESSION_STATUS_LABELS: Record<string, string> = {
  PENDING: 'Chờ học',
  COMPLETED: 'Đã học',
  CANCELLED: 'Đã hủy',
  POSTPONED: 'Tạm hoãn',
};

export const TASK_STATUS_LABELS: Record<string, string> = {
  TODO: 'Cần làm',
  IN_PROGRESS: 'Đang làm',
  DONE: 'Hoàn thành',
  CANCELLED: 'Đã hủy',
  ON_HOLD: 'Tạm hoãn',
};
