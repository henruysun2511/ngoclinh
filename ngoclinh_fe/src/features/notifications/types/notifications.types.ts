import type { PaginatedResponse } from '@/features/schedule/types/schedule.types';

export type NotificationType =
  | 'BEFORE_LESSON'
  | 'CONFIRM_LESSON'
  | 'BILLING'
  | 'DEBT'
  | 'TASK_REMINDER';

export interface NotificationItem {
  id: string;
  user_id: string;
  reminder_setting_id: string | null;
  lesson_id: string | null;
  period_id: string | null;
  statement_id: string | null;
  task_id?: string | null;
  type: NotificationType;
  channel: string;
  scheduled_at: string;
  status: string;
  title: string;
  body: string;
  sent_at: string | null;
  read_at: string | null;
  created_at: string;
  target_url: string;
}

export type NotificationsListResponse = PaginatedResponse<NotificationItem>;
