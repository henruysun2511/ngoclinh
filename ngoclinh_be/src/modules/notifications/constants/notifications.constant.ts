import { ReminderType } from '../../settings/constants/settings.constant';

export enum NotificationStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  SENT = 'SENT',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
}

export const NOTIFICATIONS_ERROR_CODE = {
  NOT_FOUND: 'NOTIFICATIONS_NOT_FOUND',
} as const;

export const NotificationType = {
  ...ReminderType,
  TASK_REMINDER: 'TASK_REMINDER',
  PINBOARD_REMINDER: 'PINBOARD_REMINDER',
} as const;
export type NotificationType =
  | ReminderType
  | 'TASK_REMINDER'
  | 'PINBOARD_REMINDER';
