import type { LessonStatus } from '../types/schedule.types';

export type ViewMode = 'day' | 'week' | 'month';
export type MainTab = 'calendar' | 'pending' | 'recurring';

export const VIEW_MODE_OPTIONS = [
  { value: 'day', label: 'Ngày' },
  { value: 'week', label: 'Tuần' },
  { value: 'month', label: 'Tháng' },
];

export const STATUS_FILTER_OPTIONS = [
  { value: '', label: 'Tất cả trạng thái' },
  { value: 'PENDING', label: 'Chờ dạy' },
  { value: 'TAUGHT', label: 'Đã dạy' },
  { value: 'ABSENT', label: 'Nghỉ học' },
  { value: 'CANCELLED', label: 'Đã hủy' },
];

export const STATUS_TEXT: Record<LessonStatus, string> = {
  PENDING: 'Chờ dạy',
  TAUGHT: 'Đã dạy',
  ABSENT: 'Nghỉ học',
  CANCELLED: 'Đã hủy',
};

export const EVENT_TONE: Record<LessonStatus, string> = {
  PENDING: 'bg-primary',
  TAUGHT: 'bg-mint',
  ABSENT: 'bg-pink',
  CANCELLED: 'bg-[#e7e2e9] line-through',
};
