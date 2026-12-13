'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { extractErrorMessage } from '@/lib/api-error';
import { scheduleService } from '../services/schedule.service';
import type {
  CancelLessonPayload,
  CreateManualLessonPayload,
  CreateRecurringSchedulePayload,
  GenerateLessonsPayload,
  LessonQueryParams,
  RescheduleLessonPayload,
  UpdateLessonPayload,
  UpdateRecurringVersionPayload,
} from '../types/schedule.types';

export const scheduleKeys = {
  all: ['schedule'] as const,
  lessons: () => [...scheduleKeys.all, 'lessons'] as const,
  lessonList: (params: LessonQueryParams) =>
    [...scheduleKeys.lessons(), params] as const,
  lessonDetail: (id: string) => [...scheduleKeys.lessons(), id] as const,
  lessonHistory: (id: string) =>
    [...scheduleKeys.lessons(), id, 'history'] as const,
  recurring: () => [...scheduleKeys.all, 'recurring'] as const,
  recurringAll: (includeHistory?: boolean) =>
    [...scheduleKeys.recurring(), 'all', { includeHistory }] as const,
  recurringStudent: (studentId: string, includeHistory?: boolean) =>
    [...scheduleKeys.recurring(), 'student', studentId, { includeHistory }] as const,
  attempts: (params?: { result?: string; student_id?: string }) =>
    [...scheduleKeys.all, 'attempts', params] as const,
};

export function useLessonsQuery(params: LessonQueryParams, enabled = true) {
  return useQuery({
    queryKey: scheduleKeys.lessonList(params),
    queryFn: () => scheduleService.listLessons(params),
    enabled: enabled && Boolean(params.from && params.to),
  });
}

export function useLessonDetailQuery(id: string | null) {
  return useQuery({
    queryKey: scheduleKeys.lessonDetail(id ?? ''),
    queryFn: () => scheduleService.getLesson(id!),
    enabled: Boolean(id),
  });
}

export function useLessonHistoryQuery(id: string | null) {
  return useQuery({
    queryKey: scheduleKeys.lessonHistory(id ?? ''),
    queryFn: () => scheduleService.getLessonHistory(id!, { page: 1, page_size: 20 }),
    enabled: Boolean(id),
  });
}

export function useAllRecurringSchedulesQuery(includeHistory = false) {
  return useQuery({
    queryKey: scheduleKeys.recurringAll(includeHistory),
    queryFn: () => scheduleService.listAllRecurring(includeHistory),
  });
}

export function useStudentRecurringSchedulesQuery(
  studentId: string,
  includeHistory = false,
) {
  return useQuery({
    queryKey: scheduleKeys.recurringStudent(studentId, includeHistory),
    queryFn: () => scheduleService.listStudentRecurring(studentId, includeHistory),
    enabled: Boolean(studentId),
  });
}

export function useCreateManualLessonMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateManualLessonPayload) =>
      scheduleService.createManualLesson(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: scheduleKeys.lessons() });
      toast.success('Đã tạo buổi học mới.');
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error, 'Không thể tạo buổi học.'));
    },
  });
}

export function useUpdateLessonMutation(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateLessonPayload) =>
      scheduleService.updateLesson(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: scheduleKeys.lessons() });
      queryClient.invalidateQueries({ queryKey: scheduleKeys.lessonDetail(id) });
      queryClient.invalidateQueries({ queryKey: scheduleKeys.lessonHistory(id) });
      toast.success('Đã cập nhật ghi chú buổi học.');
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error, 'Không thể cập nhật buổi học.'));
    },
  });
}

export function useRescheduleLessonMutation(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: RescheduleLessonPayload) =>
      scheduleService.rescheduleLesson(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: scheduleKeys.lessons() });
      queryClient.invalidateQueries({ queryKey: scheduleKeys.lessonDetail(id) });
      queryClient.invalidateQueries({ queryKey: scheduleKeys.lessonHistory(id) });
      toast.success('Đã dời lịch buổi học.');
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error, 'Không thể dời lịch buổi học.'));
    },
  });
}

export function useCancelLessonMutation(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CancelLessonPayload) =>
      scheduleService.cancelLesson(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: scheduleKeys.lessons() });
      queryClient.invalidateQueries({ queryKey: scheduleKeys.lessonDetail(id) });
      queryClient.invalidateQueries({ queryKey: scheduleKeys.lessonHistory(id) });
      toast.success('Đã hủy buổi học.');
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error, 'Không thể hủy buổi học.'));
    },
  });
}

export function useCreateStudentRecurringMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      studentId,
      payload,
    }: {
      studentId: string;
      payload: CreateRecurringSchedulePayload;
    }) => scheduleService.createStudentRecurring(studentId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: scheduleKeys.recurring() });
      toast.success('Đã tạo lịch cố định mới.');
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error, 'Không thể tạo lịch cố định.'));
    },
  });
}

export function useUpdateRecurringVersionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateRecurringVersionPayload;
    }) => scheduleService.updateRecurringVersion(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: scheduleKeys.recurring() });
      toast.success('Đã cập nhật phiên bản lịch cố định.');
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error, 'Không thể cập nhật lịch cố định.'));
    },
  });
}

export function useGenerateLessonsMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: GenerateLessonsPayload) =>
      scheduleService.generateLessons(payload),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: scheduleKeys.lessons() });
      toast.success(
        `Đã sinh ${res.created} buổi học (bỏ qua ${res.skipped}, trùng ${res.conflicts}).`,
      );
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error, 'Không thể sinh buổi học từ lịch mẫu.'));
    },
  });
}
