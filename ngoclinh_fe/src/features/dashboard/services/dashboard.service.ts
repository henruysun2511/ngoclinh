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
};
