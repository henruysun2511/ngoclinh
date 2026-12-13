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
