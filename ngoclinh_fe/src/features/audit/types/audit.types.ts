export type AuditModuleName =
  | 'AUTH'
  | 'USERS'
  | 'STUDENTS'
  | 'SCHEDULE'
  | 'SESSIONS'
  | 'TUITION'
  | 'PAYMENTS'
  | 'SETTINGS'
  | 'TASKS'
  | 'BROADCASTS';

export type AuditAction =
  | 'LOGIN'
  | 'PASSWORD_CHANGE'
  | 'CREATE'
  | 'UPDATE'
  | 'DELETE'
  | 'STATUS_CHANGE'
  | 'FINALIZE'
  | 'ADJUST'
  | 'VOID'
  | 'BROADCAST';

export interface AuditLogItem {
  id: string;
  actor_id: string | null;
  actor_name: string | null;
  actor_role: string | null;
  module: AuditModuleName;
  action: AuditAction;
  entity_type: string;
  entity_id: string | null;
  summary: string;
  before_data: Record<string, unknown> | null;
  after_data: Record<string, unknown> | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

export interface AuditActorOption {
  id: string;
  full_name: string;
  username: string | null;
  role: 'admin' | 'tutor';
}

export interface AuditQueryParams {
  q?: string;
  module?: AuditModuleName;
  action?: AuditAction;
  actor_id?: string;
  from?: string;
  to?: string;
  page?: number;
  page_size?: number;
}

export interface AuditListResponse {
  items: AuditLogItem[];
  page: number;
  page_size: number;
  total: number;
}
