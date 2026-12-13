export enum BillingPeriodMode {
  CALENDAR_MONTH = 'CALENDAR_MONTH',
}

export enum BillingDueRule {
  DAYS_AFTER_CLOSE = 'DAYS_AFTER_CLOSE',
  FIXED_DAY = 'FIXED_DAY',
}

export enum ReminderType {
  BEFORE_LESSON = 'BEFORE_LESSON',
  CONFIRM_LESSON = 'CONFIRM_LESSON',
  BILLING = 'BILLING',
  DEBT = 'DEBT',
}

export enum ReminderChannel {
  IN_APP = 'IN_APP',
}

export const DEFAULT_TIMEZONE = 'Asia/Ho_Chi_Minh';
