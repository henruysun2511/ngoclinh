import type { PaginatedResponse } from '@/features/schedule/types/schedule.types';

export type TaskStatus =
  | 'TODO'
  | 'IN_PROGRESS'
  | 'DONE'
  | 'PAUSED'
  | 'CANCELLED';
export type TaskPriority = 'URGENT' | 'HIGH' | 'MEDIUM' | 'LOW';
export type TaskCategory =
  | 'TEACHING'
  | 'TUITION'
  | 'LEARNING'
  | 'PERSONAL'
  | 'OTHER';
export type TaskDueKind = 'NONE' | 'DATE' | 'DATETIME';
export type TaskScope = 'overdue' | 'today' | 'upcoming' | 'undated';
export interface TaskChecklistItem {
  id: string;
  content: string;
  is_done: boolean;
  position: number;
  completed_at: string | null;
}
export interface TaskReminderInput {
  kind: 'BEFORE_DUE' | 'AT';
  offset_minutes?: number;
  remind_at?: string;
}
export interface TaskReminder extends TaskReminderInput {
  id: string;
  scheduled_at: string;
  status: 'PENDING' | 'SENT' | 'CANCELLED';
}
export interface TaskItem {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  category: TaskCategory;
  start_date: string | null;
  due_kind: TaskDueKind;
  due_date: string | null;
  due_at: string | null;
  student_id: string | null;
  student_name: string | null;
  lesson_id: string | null;
  source: 'MANUAL' | 'SYSTEM';
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  row_version: number;
  checklist_total: number;
  checklist_done: number;
  is_overdue: boolean;
}
export interface TaskDetail extends TaskItem {
  checklist: TaskChecklistItem[];
  reminders: TaskReminder[];
  student: { id: string; full_name: string } | null;
  lesson: {
    id: string;
    start_at: string;
    end_at: string;
    status: string;
  } | null;
}
export interface TaskHistoryItem {
  id: string;
  change_type: string;
  before_data: Record<string, unknown> | null;
  after_data: Record<string, unknown>;
  reason: string | null;
  created_at: string;
}
export interface TaskInput {
  title: string;
  description: string;
  priority: TaskPriority;
  category: TaskCategory;
  start_date: string | null;
  due_kind: TaskDueKind;
  due_date: string | null;
  due_at: string | null;
  student_id: string | null;
  lesson_id: string | null;
  checklist?: { id?: string; content: string; is_done: boolean }[];
  reminders?: TaskReminderInput[];
  allow_past_due?: boolean;
}
export interface TaskQuery {
  q?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  category?: TaskCategory;
  student_id?: string;
  source?: 'MANUAL' | 'SYSTEM';
  from?: string;
  to?: string;
  scope?: TaskScope;
  sort?: 'priority' | 'due_at' | 'created_at' | 'title';
  order?: 'ASC' | 'DESC';
  page?: number;
  page_size?: number;
}
export interface TaskSummary {
  total: number;
  todo: number;
  in_progress: number;
  done: number;
  paused: number;
  overdue: number;
  today: number;
  undated: number;
}
export type TaskListResponse = PaginatedResponse<TaskItem>;
