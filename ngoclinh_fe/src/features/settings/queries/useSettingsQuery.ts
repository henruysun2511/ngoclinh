'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { extractErrorMessage } from '@/lib/api-error';
import { settingsService } from '../services/settings.service';
import type {
  CreateBillingVersionInput,
  CreateTuitionTemplateInput,
  ReminderType,
  UpdateReminderInput,
} from '../types/settings.types';

export const settingsKeys = {
  all: ['settings'] as const,
  billing: () => [...settingsKeys.all, 'billing'] as const,
  reminders: () => [...settingsKeys.all, 'reminders'] as const,
  template: () => [...settingsKeys.all, 'template'] as const,
};

export function useBillingSettingsQuery() {
  return useQuery({
    queryKey: settingsKeys.billing(),
    queryFn: ({ signal }) => settingsService.getBilling(signal),
  });
}

export function useRemindersQuery() {
  return useQuery({
    queryKey: settingsKeys.reminders(),
    queryFn: ({ signal }) => settingsService.getReminders(signal),
  });
}

export function useTuitionTemplateQuery() {
  return useQuery({
    queryKey: settingsKeys.template(),
    queryFn: ({ signal }) => settingsService.getTuitionTemplate(signal),
  });
}

export function useCreateBillingVersionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateBillingVersionInput) =>
      settingsService.createBillingVersion(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: settingsKeys.billing() });
      toast.success('Đã lưu cấu hình thời hạn thanh toán.');
    },
    onError: (err) => {
      toast.error('Không thể lưu cấu hình học phí', {
        description: extractErrorMessage(err),
      });
    },
  });
}

export function useUpdateReminderMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      type,
      input,
    }: {
      type: ReminderType;
      input: UpdateReminderInput;
    }) => settingsService.updateReminder(type, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: settingsKeys.reminders(),
      });
      void queryClient.invalidateQueries({ queryKey: settingsKeys.billing() });
      toast.success('Đã cập nhật cấu hình nhắc nhở.');
    },
    onError: (err) => {
      toast.error('Không thể cập nhật nhắc nhở', {
        description: extractErrorMessage(err),
      });
    },
  });
}

export function useCreateTuitionTemplateMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateTuitionTemplateInput) =>
      settingsService.createTuitionTemplateVersion(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: settingsKeys.template() });
      toast.success('Đã lưu mẫu bảng học phí mới.');
    },
    onError: (err) => {
      toast.error('Không thể lưu mẫu học phí', {
        description: extractErrorMessage(err),
      });
    },
  });
}

export function useResetTuitionTemplateMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (expectedVersionNo: number) =>
      settingsService.resetTuitionTemplate(expectedVersionNo),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: settingsKeys.template() });
      toast.success('Đã khôi phục mẫu học phí mặc định.');
    },
    onError: (err) => {
      toast.error('Không thể khôi phục mẫu mặc định', {
        description: extractErrorMessage(err),
      });
    },
  });
}
