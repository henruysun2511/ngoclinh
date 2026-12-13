export type BillingPeriodMode = 'CALENDAR_MONTH';
export type BillingDueRule = 'DAYS_AFTER_CLOSE' | 'FIXED_DAY';
export type ReminderType =
  | 'BEFORE_LESSON'
  | 'CONFIRM_LESSON'
  | 'BILLING'
  | 'DEBT';
export type ReminderChannel = 'IN_APP';

export interface BillingSetting {
  id: string;
  user_id: string;
  valid_from: string;
  valid_to: string | null;
  timezone: string;
  period_mode: BillingPeriodMode;
  due_rule: BillingDueRule;
  due_value: number;
  created_at: string;
}

export interface ReminderSetting {
  id: string;
  user_id: string;
  type: ReminderType;
  channel: ReminderChannel;
  is_enabled: boolean;
  offset_minutes: number | null;
  repeat_minutes: number | null;
  billing_day: number | null;
  local_time: string | null;
  late_reminder_enabled: boolean;
  updated_at: string;
  row_version: number;
}

export interface BillingOverview {
  setting: BillingSetting;
  billing_reminder: ReminderSetting | null;
}

export interface CreateBillingVersionInput {
  period_mode: BillingPeriodMode;
  due_rule: BillingDueRule;
  due_value: number;
  valid_from: string;
  expected_setting_id: string;
}

export interface UpdateReminderInput {
  is_enabled: boolean;
  channel?: ReminderChannel;
  offset_minutes?: number | null;
  repeat_minutes?: number | null;
  billing_day?: number | null;
  local_time?: string | null;
  late_reminder_enabled?: boolean;
  row_version: number;
}

export interface TuitionDisplayOptions {
  show_previous_debt: boolean;
  show_lesson_notes: boolean;
  show_unit_price: boolean;
}

export interface TuitionTemplate {
  id: string;
  user_id: string;
  version_no: number;
  title: string;
  teacher_display_name: string | null;
  payment_instructions: string | null;
  display_options: TuitionDisplayOptions;
  is_current: boolean;
  created_at: string;
}

export interface CreateTuitionTemplateInput {
  title: string;
  teacher_display_name?: string | null;
  payment_instructions?: string | null;
  display_options: TuitionDisplayOptions;
  expected_version_no: number;
}
