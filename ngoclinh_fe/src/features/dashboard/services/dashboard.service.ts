import { apiClient } from '@/lib/api-client';

interface ApiEnvelope<T> {
  data: T;
  message?: string;
}

export interface DashboardTeachingOverview {
  month: string;
  active_students: number;
  total_students: number;
  counts_by_status: {
    PENDING: number;
    TAUGHT: number;
    ABSENT: number;
    CANCELLED: number;
  };
}

export interface DashboardTasksOverview {
  upcoming_lessons: {
    id: string;
    student_id: string;
    student_name: string;
    start_at: string;
    end_at: string;
    applied_fee: number;
  }[];
  pending_confirmation_lessons: {
    id: string;
    student_id: string;
    student_name: string;
    start_at: string;
    end_at: string;
    applied_fee: number;
    row_version: number;
  }[];
  pending_confirmation_count: number;
  overdue_debts_count: number;
}

export interface DashboardFinanceOverview {
  month: string;
  period_id: string | null;
  expected_total: number;
  draft_total: number;
  finalized_total: number;
  unclosed_tuition_count: number;
  received_total: number;
  outstanding_balance: number;
  unpaid_statements_count: number;
}

export interface DashboardAdminOverview {
  month: string;
  users: {
    total: number;
    active: number;
    locked: number;
    tutors: number;
    admins: number;
    recent: {
      id: string;
      full_name: string;
      login_email: string;
      role: 'admin' | 'tutor';
      is_active: boolean;
      created_at: string;
    }[];
  };
  support: {
    unread_chat_count: number;
    active_popups_count: number;
    active_minis_count: number;
    recent_broadcasts: {
      id: string;
      title: string;
      display_style: 'POPUP' | 'MINI_MARQUEE';
      blocking_mode: 'BLOCKING' | 'DISMISSIBLE';
      is_active: boolean;
      created_at: string;
      total_recipients: number;
      acknowledged_count: number;
    }[];
  };
  platform: {
    total_students: number;
    lessons_this_month: number;
    lessons_taught: number;
  };
  recent_audits: {
    id: string;
    actor_name: string | null;
    actor_role: string | null;
    module: string;
    action: string;
    summary: string;
    created_at: string;
  }[];
}

export const dashboardService = {
  async getTeaching(month: string): Promise<DashboardTeachingOverview> {
    const res = await apiClient.get<ApiEnvelope<DashboardTeachingOverview>>(
      '/dashboard/teaching',
      { params: { month } },
    );
    return res.data.data;
  },

  async getTasks(): Promise<DashboardTasksOverview> {
    const res = await apiClient.get<ApiEnvelope<DashboardTasksOverview>>(
      '/dashboard/tasks',
    );
    return res.data.data;
  },

  async getFinance(month: string): Promise<DashboardFinanceOverview> {
    const res = await apiClient.get<ApiEnvelope<DashboardFinanceOverview>>(
      '/dashboard/finance',
      { params: { month } },
    );
    return res.data.data;
  },

  async getAdminOverview(): Promise<DashboardAdminOverview> {
    const res = await apiClient.get<ApiEnvelope<DashboardAdminOverview>>(
      '/dashboard/admin',
    );
    return res.data.data;
  },
};
