import { apiClient } from '@/lib/api-client';
import type { PaginatedResponse } from '@/features/schedule/types/schedule.types';
import type {
  AdjustLessonStatusPayload,
  ConfirmLessonPayload,
  PendingConfirmationQueryParams,
  PreviewLessonFeePayload,
  PreviewLessonFeeResult,
  PreviewStatusAdjustmentPayload,
  PreviewStatusAdjustmentResult,
  SessionLessonItem,
  UpdateLessonFeePayload,
  UpdateLessonNotesPayload,
} from '../types/sessions.types';

interface ApiEnvelope<T> {
  data: T;
  message?: string;
}

export const sessionsService = {
  async listPendingConfirmation(
    params?: PendingConfirmationQueryParams,
  ): Promise<PaginatedResponse<SessionLessonItem>> {
    const res = await apiClient.get<
      ApiEnvelope<PaginatedResponse<SessionLessonItem>>
    >('/sessions/pending-confirmation', { params });
    return res.data.data;
  },

  async confirmLesson(
    lessonId: string,
    payload: ConfirmLessonPayload,
  ): Promise<SessionLessonItem> {
    const res = await apiClient.post<ApiEnvelope<SessionLessonItem>>(
      `/lessons/${lessonId}/confirm`,
      payload,
    );
    return res.data.data;
  },

  async previewStatusAdjustment(
    lessonId: string,
    payload: PreviewStatusAdjustmentPayload,
  ): Promise<PreviewStatusAdjustmentResult> {
    const res = await apiClient.post<ApiEnvelope<PreviewStatusAdjustmentResult>>(
      `/lessons/${lessonId}/status/preview`,
      payload,
    );
    return res.data.data;
  },

  async adjustLessonStatus(
    lessonId: string,
    payload: AdjustLessonStatusPayload,
  ): Promise<SessionLessonItem> {
    const res = await apiClient.post<ApiEnvelope<SessionLessonItem>>(
      `/lessons/${lessonId}/status-adjustments`,
      payload,
    );
    return res.data.data;
  },

  async updateLessonNotes(
    lessonId: string,
    payload: UpdateLessonNotesPayload,
  ): Promise<SessionLessonItem> {
    const res = await apiClient.patch<ApiEnvelope<SessionLessonItem>>(
      `/lessons/${lessonId}/notes`,
      payload,
    );
    return res.data.data;
  },

  async previewLessonFee(
    lessonId: string,
    payload: PreviewLessonFeePayload,
  ): Promise<PreviewLessonFeeResult> {
    const res = await apiClient.post<ApiEnvelope<PreviewLessonFeeResult>>(
      `/lessons/${lessonId}/fee/preview`,
      payload,
    );
    return res.data.data;
  },

  async updateLessonFee(
    lessonId: string,
    payload: UpdateLessonFeePayload,
  ): Promise<SessionLessonItem> {
    const res = await apiClient.patch<ApiEnvelope<SessionLessonItem>>(
      `/lessons/${lessonId}/fee`,
      payload,
    );
    return res.data.data;
  },
};
