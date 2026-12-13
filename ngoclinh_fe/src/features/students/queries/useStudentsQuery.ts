'use client';

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import { extractErrorMessage } from '@/lib/api-error';
import { studentService } from '../services/student.service';
import type {
  CreateStudentFeeRateInput,
  CreateStudentInput,
  CreateStudentStatusInput,
  StudentQueryParams,
  UpdateStudentInput,
} from '../types/student.types';

export const studentsKeys = {
  all: ['students'] as const,
  lists: () => [...studentsKeys.all, 'list'] as const,
  list: (filters?: StudentQueryParams) =>
    [...studentsKeys.lists(), filters] as const,
  details: () => [...studentsKeys.all, 'detail'] as const,
  detail: (id: string) => [...studentsKeys.details(), id] as const,
  statusHistory: (id: string) =>
    [...studentsKeys.detail(id), 'status-history'] as const,
  feeRates: (id: string) => [...studentsKeys.detail(id), 'fee-rates'] as const,
};

export function useStudentsQuery(filters: StudentQueryParams) {
  return useQuery({
    queryKey: studentsKeys.list(filters),
    queryFn: ({ signal }) => studentService.list(filters, signal),
    placeholderData: keepPreviousData,
  });
}

export function useStudentDetailQuery(id: string) {
  return useQuery({
    queryKey: studentsKeys.detail(id),
    queryFn: ({ signal }) => studentService.getById(id, signal),
    enabled: !!id,
  });
}

export function useStudentStatusHistoryQuery(id: string, page = 1) {
  return useQuery({
    queryKey: [...studentsKeys.statusHistory(id), page],
    queryFn: ({ signal }) =>
      studentService.getStatusHistory(id, { page, page_size: 20 }, signal),
    enabled: !!id,
  });
}

export function useStudentFeeRatesQuery(id: string, page = 1) {
  return useQuery({
    queryKey: [...studentsKeys.feeRates(id), page],
    queryFn: ({ signal }) =>
      studentService.getFeeRates(id, { page, page_size: 20 }, signal),
    enabled: !!id,
  });
}

export function useCreateStudentMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateStudentInput) => studentService.create(input),
    onSuccess: (created) => {
      void queryClient.invalidateQueries({ queryKey: studentsKeys.lists() });
      toast.success('Đã thêm học sinh mới!', {
        description: `Hồ sơ ${created.full_name} đã sẵn sàng.`,
      });
    },
    onError: (err) => {
      toast.error('Không thể thêm học sinh', {
        description: extractErrorMessage(err),
      });
    },
  });
}

export function useUpdateStudentMutation(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateStudentInput) => studentService.update(id, input),
    onSuccess: (updated) => {
      queryClient.setQueryData(studentsKeys.detail(id), updated);
      void queryClient.invalidateQueries({ queryKey: studentsKeys.lists() });
      toast.success('Đã cập nhật hồ sơ học sinh.');
    },
    onError: (err) => {
      toast.error('Không thể cập nhật học sinh', {
        description: extractErrorMessage(err),
      });
    },
  });
}

export function useAddStudentStatusMutation(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateStudentStatusInput) =>
      studentService.addStatusHistory(id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: studentsKeys.detail(id) });
      void queryClient.invalidateQueries({
        queryKey: studentsKeys.statusHistory(id),
      });
      void queryClient.invalidateQueries({ queryKey: studentsKeys.lists() });
      toast.success('Đã cập nhật trạng thái học sinh.');
    },
    onError: (err) => {
      toast.error('Không thể cập nhật trạng thái', {
        description: extractErrorMessage(err),
      });
    },
  });
}

export function useAddStudentFeeRateMutation(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateStudentFeeRateInput) =>
      studentService.addFeeRate(id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: studentsKeys.detail(id) });
      void queryClient.invalidateQueries({
        queryKey: studentsKeys.feeRates(id),
      });
      void queryClient.invalidateQueries({ queryKey: studentsKeys.lists() });
      toast.success('Đã thiết lập mức học phí mới.');
    },
    onError: (err) => {
      toast.error('Không thể thiết lập mức học phí', {
        description: extractErrorMessage(err),
      });
    },
  });
}
