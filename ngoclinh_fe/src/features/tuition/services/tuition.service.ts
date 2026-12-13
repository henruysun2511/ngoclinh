import { apiClient } from '@/lib/api-client';
import type {
  BillingPeriodItem,
  FinalizeTuitionResult,
  TuitionAdjustmentItem,
  TuitionAdjustmentKind,
  TuitionPeriodDetail,
  TuitionPreviewResult,
  TuitionStatementItem,
  TuitionStatementStatus,
  TuitionStatementsResponse,
  TuitionStatementVersionItem,
  TuitionSummaryResponse,
  TuitionSummaryStatus,
} from '../types/tuition.types';

interface ApiEnvelope<T> {
  data: T;
  message?: string;
}

export const tuitionService = {
  async listBillingPeriods(): Promise<BillingPeriodItem[]> {
    const res = await apiClient.get<ApiEnvelope<BillingPeriodItem[]>>(
      '/billing-periods',
    );
    return res.data.data;
  },

  async getSummary(params: {
    period_id: string;
    student_id?: string;
    status?: TuitionSummaryStatus;
    page?: number;
    page_size?: number;
  }): Promise<TuitionSummaryResponse> {
    const res = await apiClient.get<ApiEnvelope<TuitionSummaryResponse>>(
      '/tuition/summary',
      { params },
    );
    return res.data.data;
  },

  async listStatements(params?: {
    period_id?: string;
    student_id?: string;
    status?: TuitionStatementStatus;
    page?: number;
    page_size?: number;
  }): Promise<TuitionStatementsResponse> {
    const res = await apiClient.get<ApiEnvelope<TuitionStatementsResponse>>(
      '/tuition/statements',
      { params },
    );
    return res.data.data;
  },

  async getStudentPeriodDetail(
    studentId: string,
    periodId: string,
  ): Promise<TuitionPeriodDetail> {
    const res = await apiClient.get<ApiEnvelope<TuitionPeriodDetail>>(
      `/tuition/students/${studentId}/periods/${periodId}`,
    );
    return res.data.data;
  },

  async ensureDraft(
    studentId: string,
    periodId: string,
  ): Promise<TuitionStatementItem> {
    const res = await apiClient.post<ApiEnvelope<TuitionStatementItem>>(
      `/tuition/students/${studentId}/periods/${periodId}/draft`,
    );
    return res.data.data;
  },

  async createAdjustment(
    statementId: string,
    payload: {
      kind: TuitionAdjustmentKind;
      amount: number;
      reason: string;
      row_version: number;
    },
  ): Promise<TuitionAdjustmentItem> {
    const res = await apiClient.post<ApiEnvelope<TuitionAdjustmentItem>>(
      `/tuition/statements/${statementId}/adjustments`,
      payload,
    );
    return res.data.data;
  },

  async voidAdjustment(
    statementId: string,
    adjustmentKey: string,
    payload: { reason: string; row_version: number },
  ): Promise<TuitionAdjustmentItem> {
    const res = await apiClient.post<ApiEnvelope<TuitionAdjustmentItem>>(
      `/tuition/statements/${statementId}/adjustments/${adjustmentKey}/void`,
      payload,
    );
    return res.data.data;
  },

  async previewTuition(
    studentId: string,
    periodId: string,
  ): Promise<TuitionPreviewResult> {
    const res = await apiClient.get<ApiEnvelope<TuitionPreviewResult>>(
      `/tuition/students/${studentId}/periods/${periodId}/preview`,
    );
    return res.data.data;
  },

  async finalizeTuition(
    studentId: string,
    periodId: string,
    payload: { preview_token: string; confirmed: boolean },
  ): Promise<FinalizeTuitionResult> {
    const res = await apiClient.post<ApiEnvelope<FinalizeTuitionResult>>(
      `/tuition/students/${studentId}/periods/${periodId}/finalize`,
      payload,
    );
    return res.data.data;
  },

  async listVersions(
    statementId: string,
  ): Promise<TuitionStatementVersionItem[]> {
    const res = await apiClient.get<ApiEnvelope<TuitionStatementVersionItem[]>>(
      `/tuition/statements/${statementId}/versions`,
    );
    return res.data.data;
  },

  async previewCorrection(
    statementId: string,
    payload: {
      expected_version_no: number;
      corrections: { description: string; amount: number }[];
      reason: string;
    },
  ): Promise<{
    statement_id: string;
    expected_version_no: number;
    before_total: number;
    after_total: number;
    delta: number;
    paid_amount: number;
    after_balance: number;
    preview_token: string;
  }> {
    const res = await apiClient.post<
      ApiEnvelope<{
        statement_id: string;
        expected_version_no: number;
        before_total: number;
        after_total: number;
        delta: number;
        paid_amount: number;
        after_balance: number;
        preview_token: string;
      }>
    >(`/tuition/statements/${statementId}/corrections/preview`, payload);
    return res.data.data;
  },

  async createCorrection(
    statementId: string,
    payload: {
      expected_version_no: number;
      corrections: { description: string; amount: number }[];
      reason: string;
      preview_token: string;
    },
  ): Promise<{
    statement_id: string;
    version_no: number;
    total_due: number;
    balance: number;
  }> {
    const res = await apiClient.post<
      ApiEnvelope<{
        statement_id: string;
        version_no: number;
        total_due: number;
        balance: number;
      }>
    >(`/tuition/statements/${statementId}/corrections`, payload);
    return res.data.data;
  },

  async exportTuition(
    studentId: string,
    periodId: string,
    format: 'svg' | 'html' = 'svg',
  ): Promise<void> {
    const res = await apiClient.post(
      `/tuition/students/${studentId}/periods/${periodId}/export`,
      { format },
      { responseType: 'blob' },
    );
    const blob = new Blob([res.data], {
      type: format === 'html' ? 'text/html;charset=utf-8' : 'image/svg+xml;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hoc-phi-${periodId.slice(0, 8)}.${format}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  },
};
