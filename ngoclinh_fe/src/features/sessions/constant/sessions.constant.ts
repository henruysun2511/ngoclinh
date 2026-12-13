import type { LessonStatus } from '@/features/schedule/types/schedule.types';

export type SessionFilterStatus = '' | LessonStatus | 'OVERDUE';

export const STATUS_FILTER_OPTIONS = [
  { value: '', label: 'Tất cả trạng thái' },
  { value: 'PENDING', label: 'Chờ dạy' },
  { value: 'TAUGHT', label: 'Đã dạy' },
  { value: 'ABSENT', label: 'Nghỉ học' },
  { value: 'CANCELLED', label: 'Đã hủy' },
  { value: 'OVERDUE', label: 'Quá giờ chưa xác nhận' },
];
