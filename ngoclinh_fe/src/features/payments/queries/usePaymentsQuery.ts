'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { extractErrorMessage } from '@/lib/api-error';
import { tuitionKeys } from '@/features/tuition/queries/useTuitionQuery';
import { paymentsService } from '../services/payments.service';
import type {
  DebtPaymentStatus,
  PaymentMethod,
  PaymentStatus,
} from '../types/payments.types';

export const paymentsKeys = {
  all: ['payments'] as const,
  debt: (statementId: string) =>
    [...paymentsKeys.all, 'debt', statementId] as const,
  debts: (params?: {
    student_id?: string;
    period_id?: string;
    overdue?: boolean;
    outstanding?: boolean;
    payment_status?: DebtPaymentStatus;
    page?: number;
  }) => [...paymentsKeys.all, 'debts', params] as const,
  studentDebts: (studentId: string) =>
    [...paymentsKeys.all, 'student-debts', studentId] as const,
  list: (params?: {
    student_id?: string;
    received_from?: string;
    received_to?: string;
    method?: PaymentMethod;
    status?: PaymentStatus;
    page?: number;
  }) => [...paymentsKeys.all, 'list', params] as const,
  detail: (id: string) => [...paymentsKeys.all, 'detail', id] as const,
  history: (id: string) => [...paymentsKeys.all, 'history', id] as const,
};

export function useDebtDetailQuery(statementId: string) {
  return useQuery({
    queryKey: paymentsKeys.debt(statementId),
    queryFn: () => paymentsService.getDebt(statementId),
    enabled: Boolean(statementId),
  });
}

export function useDebtsQuery(
  params?: {
    student_id?: string;
    period_id?: string;
    overdue?: boolean;
    outstanding?: boolean;
    payment_status?: DebtPaymentStatus;
    page?: number;
    page_size?: number;
  },
  enabled = true,
) {
  return useQuery({
    queryKey: paymentsKeys.debts(params),
    queryFn: () => paymentsService.listDebts(params),
    enabled,
  });
}

export function useStudentDebtsQuery(studentId: string) {
  return useQuery({
    queryKey: paymentsKeys.studentDebts(studentId),
    queryFn: () => paymentsService.getStudentDebts(studentId),
    enabled: Boolean(studentId),
  });
}

export function usePaymentsListQuery(
  params?: {
    student_id?: string;
    received_from?: string;
    received_to?: string;
    method?: PaymentMethod;
    status?: PaymentStatus;
    page?: number;
    page_size?: number;
  },
  enabled = true,
) {
  return useQuery({
    queryKey: paymentsKeys.list(params),
    queryFn: () => paymentsService.listPayments(params),
    enabled,
  });
}

export function usePaymentDetailQuery(id: string | null) {
  return useQuery({
    queryKey: paymentsKeys.detail(id ?? ''),
    queryFn: () => paymentsService.getPayment(id!),
    enabled: Boolean(id),
  });
}

export function usePaymentHistoryQuery(id: string | null) {
  return useQuery({
    queryKey: paymentsKeys.history(id ?? ''),
    queryFn: () => paymentsService.getPaymentHistory(id!),
    enabled: Boolean(id),
  });
}

export function useCreatePaymentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: paymentsService.createPayment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: paymentsKeys.all });
      queryClient.invalidateQueries({ queryKey: tuitionKeys.all });
      toast.success('Đã ghi nhận thanh toán.');
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error, 'Không thể ghi nhận thanh toán.'));
    },
  });
}

export function useUpdatePaymentMutation(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      amount?: number;
      received_date?: string;
      method?: PaymentMethod;
      reference_code?: string;
      notes?: string;
      reason: string;
      row_version: number;
    }) => paymentsService.updatePayment(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: paymentsKeys.all });
      toast.success('Đã cập nhật giao dịch thanh toán.');
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error, 'Không thể cập nhật thanh toán.'));
    },
  });
}

export function useVoidPaymentMutation(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { reason: string; row_version: number }) =>
      paymentsService.voidPayment(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: paymentsKeys.all });
      toast.success('Đã hủy giao dịch thanh toán.');
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error, 'Không thể hủy giao dịch.'));
    },
  });
}
