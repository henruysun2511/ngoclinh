export type StudentStatus = 'ACTIVE' | 'PAUSED' | 'STOPPED';

export interface Student {
  id: string;
  user_id: string;
  full_name: string;
  class_name: string | null;
  subject: string | null;
  start_date: string | null;
  student_phone: string | null;
  student_email: string | null;
  guardian_name: string | null;
  guardian_phone: string | null;
  guardian_email: string | null;
  notes: string | null;
  avatar_url: string | null;
  avatar_key: string | null;
  current_status: StudentStatus;
  current_fee_amount: string | null;
  row_version: number;
  created_at: string;
  updated_at: string;
}

export interface StudentListResponse {
  items: Student[];
  page: number;
  page_size: number;
  total: number;
}

export interface StudentQueryParams {
  q?: string;
  status?: StudentStatus;
  page?: number;
  page_size?: number;
  sort_by?: 'created_at' | 'full_name';
  sort_order?: 'ASC' | 'DESC';
}

export interface DuplicateCheckResult {
  matches: Student[];
  warning: string | null;
}

export interface CreateStudentInput {
  full_name: string;
  class_name?: string | null;
  subject?: string | null;
  start_date?: string | null;
  student_phone?: string | null;
  student_email?: string | null;
  guardian_name?: string | null;
  guardian_phone?: string | null;
  guardian_email?: string | null;
  notes?: string | null;
  avatar_url?: string | null;
  avatar_key?: string | null;
  initial_fee?: {
    amount: number;
    valid_from: string;
  };
}

export interface UpdateStudentInput {
  full_name?: string;
  class_name?: string | null;
  subject?: string | null;
  start_date?: string | null;
  student_phone?: string | null;
  student_email?: string | null;
  guardian_name?: string | null;
  guardian_phone?: string | null;
  guardian_email?: string | null;
  notes?: string | null;
  avatar_url?: string | null;
  avatar_key?: string | null;
  row_version: number;
}

export interface StudentStatusRecord {
  id: string;
  student_id: string;
  status: StudentStatus;
  effective_from: string;
  reason: string | null;
  changed_by: string;
  created_at: string;
}

export interface StudentFeeRateRecord {
  id: string;
  student_id: string;
  amount: string;
  valid_from: string;
  valid_to: string | null;
  reason: string | null;
  created_by: string;
  created_at: string;
}

export interface PaginatedHistory<T> {
  items: T[];
  page: number;
  page_size: number;
  total: number;
}

export interface CreateStudentStatusInput {
  status: StudentStatus;
  effective_from: string;
  reason?: string | null;
  row_version: number;
}

export interface CreateStudentFeeRateInput {
  amount: number;
  valid_from: string;
  reason?: string | null;
  row_version: number;
}

export interface MonthlySheetLessonRow {
  id: string;
  date_ymd: string;
  start_at: string;
  end_at: string;
  status: 'PENDING' | 'TAUGHT' | 'ABSENT' | 'CANCELLED';
  subject: string | null;
  lesson_content: string | null;
  homework: string | null;
  notes: string | null;
  applied_fee: number;
  charge_amount: number | null;
  fee_amount: number;
  row_version: number;
}

export interface MonthlySheetDailyNoteRow {
  id: string;
  note_date: string;
  note: string;
}

export interface MonthlySheetData {
  student: {
    id: string;
    full_name: string;
    class_name: string | null;
    subject: string | null;
    guardian_name: string | null;
    guardian_email: string | null;
  };
  year: number;
  month: number;
  days_in_month: number;
  lessons: MonthlySheetLessonRow[];
  daily_notes: MonthlySheetDailyNoteRow[];
  summary: {
    total_taught: number;
    total_absent: number;
    total_cancelled: number;
    total_pending: number;
    total_lesson_fee: number;
    adjustment_total: number;
    total_due: number;
    total_paid: number;
    balance: number;
  };
}

export interface UpsertDailyNoteInput {
  note_date: string;
  note: string | null;
}

export interface SendMonthlySheetEmailInput {
  year: number;
  month: number;
  recipient_email?: string | null;
  custom_message?: string | null;
}
