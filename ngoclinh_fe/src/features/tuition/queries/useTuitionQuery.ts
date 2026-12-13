'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { extractErrorMessage } from '@/lib/api-error';
import { tuitionService } from '../services/tuition.service';
import type {
  TuitionAdjustmentKind,
  TuitionStatementStatus,
  TuitionSummaryStatus,
} from '../types/tuition.types';

export const tuitionKeys = {
  all: ['tuition'] as const,
  periods: () => [...tuitionKeys.all, 'periods'] as const,
  summary: (params: {
    period_id: string;
    student_id?: string;
    status?: TuitionSummaryStatus;
    page?: number;
  }) => [...tuitionKeys.all, 'summary', params] as const,
  statements: (params?: {
    period_id?: string;
    student_id?: string;
    status?: TuitionStatementStatus;
    page?: number;
  }) => [...tuitionKeys.all, 'statements', params] as const,
  detail: (studentId: string, periodId: string) =>
    [...tuitionKeys.all, 'detail', studentId, periodId] as const,
  preview: (studentId: string, periodId: string) =>
    [...tuitionKeys.all, 'preview', studentId, periodId] as const,
  versions: (statementId: string) =>
    [...tuitionKeys.all, 'versions', statementId] as const,
};

export function useBillingPeriodsQuery() {
  return useQuery({
    queryKey: tuitionKeys.periods(),
    queryFn: () => tuitionService.listBillingPeriods(),
  });
}

export function useTuitionSummaryQuery(params: {
  period_id: string;
  student_id?: string;
  status?: TuitionSummaryStatus;
  page?: number;
  page_size?: number;
}) {
  return useQuery({
    queryKey: tuitionKeys.summary(params),
    queryFn: () => tuitionService.getSummary(params),
    enabled: Boolean(params.period_id),
  });
}

export function useTuitionStatementsQuery(params?: {
  period_id?: string;
  student_id?: string;
  status?: TuitionStatementStatus;
  page?: number;
  page_size?: number;
}) {
  return useQuery({
    queryKey: tuitionKeys.statements(params),
    queryFn: () => tuitionService.listStatements(params),
  });
}

export function useTuitionDetailQuery(studentId: string, periodId: string) {
  return useQuery({
    queryKey: tuitionKeys.detail(studentId, periodId),
    queryFn: () => tuitionService.getStudentPeriodDetail(studentId, periodId),
    enabled: Boolean(studentId && periodId),
  });
}

export function useTuitionPreviewQuery(
  studentId: string,
  periodId: string,
  enabled: boolean,
) {
  return useQuery({
    queryKey: tuitionKeys.preview(studentId, periodId),
    queryFn: () => tuitionService.previewTuition(studentId, periodId),
    enabled: enabled && Boolean(studentId && periodId),
  });
}

export function useCreateTuitionAdjustmentMutation(
  studentId: string,
  periodId: string,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      statementId?: string | null;
      kind: TuitionAdjustmentKind;
      amount: number;
      reason: string;
      rowVersion?: number;
    }) => {
      let statementId = payload.statementId;
      let rowVersion = payload.rowVersion ?? 1;
      if (!statementId) {
        const draft = await tuitionService.ensureDraft(studentId, periodId);
        statementId = draft.id;
        rowVersion = draft.row_version;
      }
      return tuitionService.createAdjustment(statementId, {
        kind: payload.kind,
        amount: payload.amount,
        reason: payload.reason,
        row_version: rowVersion,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tuitionKeys.all });
      toast.success('Đã thêm khoản điều chỉnh học phí.');
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error, 'Không thể thêm khoản điều chỉnh.'));
    },
  });
}

export function useVoidTuitionAdjustmentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      statementId: string;
      adjustmentKey: string;
      reason: string;
      rowVersion: number;
    }) =>
      tuitionService.voidAdjustment(payload.statementId, payload.adjustmentKey, {
        reason: payload.reason,
        row_version: payload.rowVersion,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tuitionKeys.all });
      toast.success('Đã hủy khoản điều chỉnh.');
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error, 'Không thể hủy khoản điều chỉnh.'));
    },
  });
}

export function useTuitionVersionsQuery(statementId: string | null) {
  return useQuery({
    queryKey: tuitionKeys.versions(statementId ?? ''),
    queryFn: () => tuitionService.listVersions(statementId!),
    enabled: Boolean(statementId),
  });
}

export function useCreateCorrectionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      statementId,
      payload,
    }: {
      statementId: string;
      payload: {
        expected_version_no: number;
        corrections: { description: string; amount: number }[];
        reason: string;
        preview_token: string;
      };
    }) => tuitionService.createCorrection(statementId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tuitionKeys.all });
      toast.success('Đã tạo phiên bản điều chỉnh sau chốt.');
    },
    onError: (error) => {
      toast.error(
        extractErrorMessage(error, 'Không thể điều chỉnh bảng học phí đã chốt.'),
      );
    },
  });
}

export function useFinalizeTuitionMutation(
  studentId: string,
  periodId: string,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (previewToken: string) =>
      tuitionService.finalizeTuition(studentId, periodId, {
        preview_token: previewToken,
        confirmed: true,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tuitionKeys.all });
      toast.success('Đã chốt bảng học phí thành công.');
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error, 'Không thể chốt bảng học phí.'));
    },
  });
}
