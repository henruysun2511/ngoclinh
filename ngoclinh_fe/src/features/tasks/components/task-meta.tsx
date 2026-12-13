import { Badge } from '@/components/ui/badge';
import type {
  TaskCategory,
  TaskPriority,
  TaskStatus,
} from '../types/tasks.types';

export const TASK_STATUSES: { value: TaskStatus; label: string }[] = [
  { value: 'TODO', label: 'Cần làm' },
  { value: 'IN_PROGRESS', label: 'Đang làm' },
  { value: 'DONE', label: 'Hoàn thành' },
  { value: 'PAUSED', label: 'Tạm hoãn' },
  { value: 'CANCELLED', label: 'Đã hủy' },
];
export const TASK_PRIORITIES: { value: TaskPriority; label: string }[] = [
  { value: 'URGENT', label: 'Khẩn cấp' },
  { value: 'HIGH', label: 'Cao' },
  { value: 'MEDIUM', label: 'Trung bình' },
  { value: 'LOW', label: 'Thấp' },
];
export const TASK_CATEGORIES: { value: TaskCategory; label: string }[] = [
  { value: 'TEACHING', label: 'Giảng dạy' },
  { value: 'TUITION', label: 'Học phí' },
  { value: 'LEARNING', label: 'Học tập' },
  { value: 'PERSONAL', label: 'Cá nhân' },
  { value: 'OTHER', label: 'Khác' },
];
export const TASK_TRANSITIONS: Record<TaskStatus, TaskStatus[]> = {
  TODO: ['IN_PROGRESS', 'DONE', 'PAUSED', 'CANCELLED'],
  IN_PROGRESS: ['DONE', 'PAUSED', 'CANCELLED'],
  PAUSED: ['TODO', 'IN_PROGRESS', 'CANCELLED'],
  DONE: ['TODO', 'IN_PROGRESS'],
  CANCELLED: [],
};
export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  return (
    <Badge
      tone={
        status === 'DONE'
          ? 'mint'
          : status === 'IN_PROGRESS'
            ? 'yellow'
            : status === 'PAUSED'
              ? 'pink'
              : 'neutral'
      }
    >
      {TASK_STATUSES.find((item) => item.value === status)?.label}
    </Badge>
  );
}
export function TaskPriorityBadge({ priority }: { priority: TaskPriority }) {
  return (
    <Badge
      tone={
        priority === 'HIGH'
          ? 'yellow'
          : priority === 'LOW'
            ? 'neutral'
            : undefined
      }
      className={
        priority === 'URGENT'
          ? 'bg-[#e63950] text-white'
          : priority === 'MEDIUM'
            ? 'bg-[#16a34a] text-white'
            : undefined
      }
    >
      {TASK_PRIORITIES.find((item) => item.value === priority)?.label}
    </Badge>
  );
}
