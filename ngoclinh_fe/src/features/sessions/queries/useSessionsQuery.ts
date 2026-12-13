'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { extractErrorMessage } from '@/lib/api-error';
import { scheduleKeys } from '@/features/schedule/queries/useScheduleQuery';
import { tuitionKeys } from '@/features/tuition/queries/useTuitionQuery';
import { sessionsService } from '../services/sessions.service';
import type {
  AdjustLessonStatusPayload,
  ConfirmLessonPayload,
  PendingConfirmationQueryParams,
  UpdateLessonFeePayload,
  UpdateLessonNotesPayload,
} from '../types/sessions.types';

export const sessionsKeys = {
  all: ['sessions'] as const,
  pendingConfirmation: (params?: PendingConfirmationQueryParams) =>
    [...sessionsKeys.all, 'pending-confirmation', params] as const,
};

export function usePendingConfirmationQuery(
  params?: PendingConfirmationQueryParams,
) {
  return useQuery({
    queryKey: sessionsKeys.pendingConfirmation(params),
    queryFn: () => sessionsService.listPendingConfirmation(params),
  });
}

function invalidateSessionAndLessonQueries(
  queryClient: ReturnType<typeof useQueryClient>,
  lessonId?: string,
) {
  queryClient.invalidateQueries({ queryKey: sessionsKeys.all });
  queryClient.invalidateQueries({ queryKey: tuitionKeys.all });
  queryClient.invalidateQueries({ queryKey: scheduleKeys.lessons() });
  if (lessonId) {
    queryClient.invalidateQueries({
      queryKey: scheduleKeys.lessonDetail(lessonId),
    });
    queryClient.invalidateQueries({
      queryKey: scheduleKeys.lessonHistory(lessonId),
    });
  }
}

export function useConfirmLessonMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      lessonId,
      payload,
    }: {
      lessonId: string;
      payload: ConfirmLessonPayload;
    }) => sessionsService.confirmLesson(lessonId, payload),
    onSuccess: (lesson) => {
      invalidateSessionAndLessonQueries(queryClient, lesson.id);
      toast.success(
        lesson.status === 'TAUGHT'
          ? 'Đã xác nhận buổi học: Đã dạy.'
          : 'Đã xác nhận buổi học: Nghỉ học.',
      );
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error, 'Không thể xác nhận buổi học.'));
    },
  });
}

export function useAdjustLessonStatusMutation(lessonId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AdjustLessonStatusPayload) =>
      sessionsService.adjustLessonStatus(lessonId, payload),
    onSuccess: () => {
      invalidateSessionAndLessonQueries(queryClient, lessonId);
      toast.success('Đã điều chỉnh trạng thái buổi học.');
    },
    onError: (error) => {
      toast.error(
        extractErrorMessage(error, 'Không thể điều chỉnh trạng thái buổi học.'),
      );
    },
  });
}

export function useUpdateLessonNotesMutation(lessonId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateLessonNotesPayload) =>
      sessionsService.updateLessonNotes(lessonId, payload),
    onSuccess: () => {
      invalidateSessionAndLessonQueries(queryClient, lessonId);
      toast.success('Đã cập nhật ghi chú buổi học.');
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error, 'Không thể cập nhật ghi chú.'));
    },
  });
}

export function useUpdateLessonFeeMutation(lessonId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateLessonFeePayload) =>
      sessionsService.updateLessonFee(lessonId, payload),
    onSuccess: () => {
      invalidateSessionAndLessonQueries(queryClient, lessonId);
      toast.success('Đã điều chỉnh học phí buổi học.');
    },
    onError: (error) => {
      toast.error(
        extractErrorMessage(error, 'Không thể điều chỉnh học phí buổi học.'),
      );
    },
  });
}
