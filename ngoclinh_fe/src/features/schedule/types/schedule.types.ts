export type LessonSource = 'RECURRING' | 'MANUAL';

export type LessonStatus = 'PENDING' | 'TAUGHT' | 'ABSENT' | 'CANCELLED';

export type FeeSource = 'STUDENT_RATE' | 'MANUAL';

export type LessonChangeType =
  | 'RESCHEDULE'
  | 'CANCEL'
  | 'STATUS'
  | 'FEE'
  | 'NOTE'
  | 'UPDATE';

export type GenerationResult = 'CREATED' | 'SKIPPED' | 'CONFLICT' | 'FAILED';

export interface LessonItem {
  id: string;
  user_id: string;
  student_id: string;
  student_name?: string;
  recurring_schedule_id: string | null;
  source: LessonSource;
  status: LessonStatus;
  start_at: string;
  end_at: string;
  applied_fee: number;
  fee_source: FeeSource;
  subject?: string | null;
  lesson_content?: string | null;
  homework?: string | null;
  notes: string | null;
  cancel_reason: string | null;
  cancelled_at: string | null;
  cancelled_by: string | null;
  row_version: number;
  created_at: string;
  updated_at: string;
}

export interface LessonHistoryItem {
  id: string;
  lesson_id: string;
  actor_id: string | null;
  change_type: LessonChangeType;
  before_data: Record<string, unknown>;
  after_data: Record<string, unknown>;
  reason: string | null;
  created_at: string;
}

export interface RecurringScheduleItem {
  id: string;
  student_id: string;
  student_name?: string;
  previous_id: string | null;
  series_key: string;
  weekday: number;
  start_time: string;
  end_time: string;
  valid_from: string;
  valid_to: string | null;
  notes: string | null;
  created_at: string;
}

export interface ScheduleGenerationAttemptItem {
  id: string;
  user_id: string;
  recurring_schedule_id: string;
  student_id: string;
  lesson_date: string;
  result: GenerationResult;
  reason_code: string | null;
  reason_detail: string | null;
  created_lesson_id: string | null;
  created_at: string;
}

export interface ConflictCheckPayload {
  student_id: string;
  start_at: string;
  end_at: string;
  exclude_lesson_id?: string;
}

export interface ConflictCheckResult {
  has_conflict: boolean;
  conflicts: LessonItem[];
}

export interface LessonQueryParams {
  from: string;
  to: string;
  student_id?: string;
  status?: LessonStatus;
}

export interface CreateManualLessonPayload {
  student_id: string;
  start_at: string;
  end_at: string;
  applied_fee?: number;
  subject?: string;
  lesson_content?: string;
  homework?: string;
  notes?: string;
  request_key?: string;
}

export interface UpdateLessonPayload {
  subject?: string | null;
  lesson_content?: string | null;
  homework?: string | null;
  notes?: string;
  row_version: number;
}

export interface RescheduleLessonPayload {
  start_at: string;
  end_at: string;
  reason?: string;
  row_version: number;
}

export interface CancelLessonPayload {
  reason?: string;
  confirmed: boolean;
  row_version: number;
}

export interface RecurringSlotInput {
  weekday: number;
  start_time: string;
  end_time: string;
  notes?: string;
}

export interface CreateRecurringSchedulePayload {
  slots: RecurringSlotInput[];
  valid_from: string;
  valid_to?: string;
}

export interface UpdateRecurringVersionPayload {
  weekday: number;
  start_time: string;
  end_time: string;
  valid_from: string;
  valid_to?: string;
  notes?: string;
  expected_schedule_id: string;
}

export interface GenerateLessonsPayload {
  from_date: string;
  to_date: string;
  student_id?: string;
}

export interface GenerateLessonsResult {
  created: number;
  skipped: number;
  conflicts: number;
  failed: number;
}

export interface GenerateLessonsPreviewItem {
  student_id: string;
  student_name: string;
  date: string;
  start_time: string;
  end_time: string;
  applied_fee: number | null;
  status: 'WILL_CREATE' | 'SKIPPED' | 'CONFLICT' | 'FAILED';
  reason: string | null;
}

export interface GenerateLessonsPreviewResult {
  summary: {
    will_create: number;
    skipped: number;
    conflicts: number;
    failed: number;
  };
  items: GenerateLessonsPreviewItem[];
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
}
