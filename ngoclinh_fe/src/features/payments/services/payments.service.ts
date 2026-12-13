import { apiClient } from '@/lib/api-client';
import type { PaginatedResponse } from '@/features/schedule/types/schedule.types';
import type {
  DebtListResponse,
  DebtItem,
  DebtPaymentStatus,
  PaymentDetail,
  PaymentHistoryItem,
  PaymentItem,
  PaymentListResponse,
  PaymentMethod,
  PaymentStatus,
  PreviewPaymentResult,
  StudentDebtsResponse,
} from '../types/payments.types';

interface ApiEnvelope<T> {
  data: T;
  message?: string;
}

export const paymentsService = {
  async getDebt(statementId: string): Promise<Omit<DebtItem, 'closed_at'>> {
    const res = await apiClient.get<ApiEnvelope<Omit<DebtItem, 'closed_at'>>>(
      `/debts/${statementId}`,
    );
    return res.data.data;
  },

  async listDebts(params?: {
    student_id?: string;
    period_id?: string;
    overdue?: boolean;
    outstanding?: boolean;
    payment_status?: DebtPaymentStatus;
    page?: number;
    page_size?: number;
  }): Promise<DebtListResponse> {
    const res = await apiClient.get<ApiEnvelope<DebtListResponse>>('/debts', {
      params,
    });
    return res.data.data;
  },

  async getStudentDebts(
    studentId: string,
    periodId?: string,
  ): Promise<StudentDebtsResponse> {
    const res = await apiClient.get<ApiEnvelope<StudentDebtsResponse>>(
      `/students/${studentId}/debts`,
      { params: periodId ? { period_id: periodId } : undefined },
    );
    return res.data.data;
  },

  async listPayments(params?: {
    student_id?: string;
    received_from?: string;
    received_to?: string;
    method?: PaymentMethod;
    status?: PaymentStatus;
    page?: number;
    page_size?: number;
  }): Promise<PaymentListResponse> {
    const res = await apiClient.get<ApiEnvelope<PaymentListResponse>>(
      '/payments',
      { params },
    );
    return res.data.data;
  },

  async getPayment(id: string): Promise<PaymentDetail> {
    const res = await apiClient.get<ApiEnvelope<PaymentDetail>>(
      `/payments/${id}`,
    );
    return res.data.data;
  },

  async getPaymentHistory(
    id: string,
  ): Promise<PaginatedResponse<PaymentHistoryItem>> {
    const res = await apiClient.get<
      ApiEnvelope<PaginatedResponse<PaymentHistoryItem>>
    >(`/payments/${id}/history`, { params: { page: 1, page_size: 20 } });
    return res.data.data;
  },

  async previewPayment(payload: {
    student_id: string;
    amount: number;
    received_date: string;
    allocations: { statement_id: string; amount: number }[];
  }): Promise<PreviewPaymentResult> {
    const res = await apiClient.post<ApiEnvelope<PreviewPaymentResult>>(
      '/payments/preview',
      payload,
    );
    return res.data.data;
  },

  async createPayment(payload: {
    student_id: string;
    amount: number;
    received_date: string;
    method?: PaymentMethod;
    reference_code?: string;
    notes?: string;
    allocations: { statement_id: string; amount: number }[];
  }): Promise<PaymentItem> {
    const res = await apiClient.post<ApiEnvelope<PaymentItem>>(
      '/payments',
      payload,
    );
    return res.data.data;
  },

  async updatePayment(
    id: string,
    payload: {
      amount?: number;
      received_date?: string;
      method?: PaymentMethod;
      reference_code?: string;
      notes?: string;
      reason: string;
      row_version: number;
    },
  ): Promise<PaymentItem> {
    const res = await apiClient.patch<ApiEnvelope<PaymentItem>>(
      `/payments/${id}`,
      payload,
    );
    return res.data.data;
  },

  async voidPayment(
    id: string,
    payload: { reason: string; row_version: number },
  ): Promise<PaymentItem> {
    const res = await apiClient.post<ApiEnvelope<PaymentItem>>(
      `/payments/${id}/void`,
      payload,
    );
    return res.data.data;
  },
};
