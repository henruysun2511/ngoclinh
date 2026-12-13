import type { PaginatedResponse } from '@/features/schedule/types/schedule.types';

export type PaymentMethod = 'CASH' | 'BANK_TRANSFER' | 'OTHER';
export type PaymentStatus = 'ACTIVE' | 'VOID';
export type DebtPaymentStatus = 'UNPAID' | 'PARTIAL' | 'PAID';

export interface DebtItem {
  statement_id: string;
  student_id: string;
  student_name: string;
  period_id: string;
  period_label: string;
  due_date: string | null;
  closed_at: string | null;
  total_due: number;
  paid_amount: number;
  balance: number;
  payment_status: DebtPaymentStatus;
  is_overdue: boolean;
}

export interface DebtListResponse extends PaginatedResponse<DebtItem> {
  summary: {
    total_due: number;
    total_paid: number;
    total_balance: number;
    overdue_count: number;
    overdue_balance?: number;
    collectible_count?: number;
    fully_paid_count?: number;
    partial_count?: number;
    outstanding_count?: number;
  };
}

export interface StudentDebtsResponse {
  student: { id: string; full_name: string };
  prior_balance: number;
  current_balance: number;
  total_balance: number;
  as_of: string;
  items: Omit<DebtItem, 'student_id' | 'student_name' | 'closed_at'>[];
}

export interface PaymentItem {
  id: string;
  student_id: string;
  student_name?: string;
  received_date: string;
  amount: string;
  method: PaymentMethod | null;
  reference_code: string | null;
  notes: string | null;
  status: PaymentStatus;
  request_key: string;
  recorded_by: string;
  row_version: number;
  created_at: string;
  updated_at: string;
}

export interface PaymentAllocationDetail {
  id: string;
  payment_id: string;
  statement_id: string;
  amount: string;
  period_label: string;
  statement_total_due: number;
}

export interface PaymentDetail extends PaymentItem {
  allocations: PaymentAllocationDetail[];
}

export interface PaymentHistoryItem {
  id: string;
  payment_id: string;
  actor_id: string;
  change_type: 'CREATE' | 'UPDATE' | 'VOID';
  before_data: Record<string, unknown> | null;
  after_data: Record<string, unknown>;
  reason: string | null;
  created_at: string;
}

export interface PaymentListResponse extends PaginatedResponse<PaymentItem> {
  total_collected: number;
}

export interface PreviewPaymentResult {
  student_id: string;
  amount: number;
  items: {
    statement_id: string;
    period_label: string;
    total_due: number;
    before_balance: number;
    allocated: number;
    after_balance: number;
  }[];
  total_before_balance: number;
  total_after_balance: number;
}
