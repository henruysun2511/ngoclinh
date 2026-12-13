import { apiClient } from '@/lib/api-client';
import type {
  CancelLessonPayload,
  ConflictCheckPayload,
  ConflictCheckResult,
  CreateManualLessonPayload,
  CreateRecurringSchedulePayload,
  GenerateLessonsPayload,
  GenerateLessonsPreviewResult,
  GenerateLessonsResult,
  LessonHistoryItem,
  LessonItem,
  LessonQueryParams,
  PaginatedResponse,
  RecurringScheduleItem,
  RescheduleLessonPayload,
  ScheduleGenerationAttemptItem,
  UpdateLessonPayload,
  UpdateRecurringVersionPayload,
} from '../types/schedule.types';

interface ApiEnvelope<T> {
  data: T;
  message?: string;
}

export const scheduleService = {
  async checkConflict(payload: ConflictCheckPayload): Promise<ConflictCheckResult> {
    const res = await apiClient.post<ApiEnvelope<ConflictCheckResult>>(
      '/schedule-conflicts/check',
      payload,
    );
    return res.data.data;
  },

  async listLessons(params: LessonQueryParams): Promise<LessonItem[]> {
    const res = await apiClient.get<ApiEnvelope<LessonItem[]>>('/lessons', {
      params,
    });
    return res.data.data;
  },

  async getLesson(id: string): Promise<LessonItem> {
    const res = await apiClient.get<ApiEnvelope<LessonItem>>(`/lessons/${id}`);
    return res.data.data;
  },

  async createManualLesson(
    payload: CreateManualLessonPayload,
  ): Promise<LessonItem> {
    const res = await apiClient.post<ApiEnvelope<LessonItem>>('/lessons', payload);
    return res.data.data;
  },

  async updateLesson(
    id: string,
    payload: UpdateLessonPayload,
  ): Promise<LessonItem> {
    const res = await apiClient.patch<ApiEnvelope<LessonItem>>(
      `/lessons/${id}`,
      payload,
    );
    return res.data.data;
  },

  async rescheduleLesson(
    id: string,
    payload: RescheduleLessonPayload,
  ): Promise<LessonItem> {
    const res = await apiClient.post<ApiEnvelope<LessonItem>>(
      `/lessons/${id}/reschedule`,
      payload,
    );
    return res.data.data;
  },

  async cancelLesson(
    id: string,
    payload: CancelLessonPayload,
  ): Promise<LessonItem> {
    const res = await apiClient.post<ApiEnvelope<LessonItem>>(
      `/lessons/${id}/cancel`,
      payload,
    );
    return res.data.data;
  },

  async getLessonHistory(
    id: string,
    params?: { page?: number; page_size?: number },
  ): Promise<PaginatedResponse<LessonHistoryItem>> {
    const res = await apiClient.get<
      ApiEnvelope<PaginatedResponse<LessonHistoryItem>>
    >(`/lessons/${id}/history`, { params });
    return res.data.data;
  },

  async listAllRecurring(
    includeHistory?: boolean,
  ): Promise<RecurringScheduleItem[]> {
    const res = await apiClient.get<ApiEnvelope<RecurringScheduleItem[]>>(
      '/recurring-schedules',
      {
        params: includeHistory ? { include_history: 'true' } : undefined,
      },
    );
    return res.data.data;
  },

  async listStudentRecurring(
    studentId: string,
    includeHistory?: boolean,
  ): Promise<RecurringScheduleItem[]> {
    const res = await apiClient.get<ApiEnvelope<RecurringScheduleItem[]>>(
      `/students/${studentId}/recurring-schedules`,
      {
        params: includeHistory ? { include_history: 'true' } : undefined,
      },
    );
    return res.data.data;
  },

  async createStudentRecurring(
    studentId: string,
    payload: CreateRecurringSchedulePayload,
  ): Promise<RecurringScheduleItem[]> {
    const res = await apiClient.post<ApiEnvelope<RecurringScheduleItem[]>>(
      `/students/${studentId}/recurring-schedules`,
      payload,
    );
    return res.data.data;
  },

  async updateRecurringVersion(
    id: string,
    payload: UpdateRecurringVersionPayload,
  ): Promise<RecurringScheduleItem> {
    const res = await apiClient.post<ApiEnvelope<RecurringScheduleItem>>(
      `/recurring-schedules/${id}/versions`,
      payload,
    );
    return res.data.data;
  },

  async previewGenerateLessons(
    payload: GenerateLessonsPayload,
  ): Promise<GenerateLessonsPreviewResult> {
    const res = await apiClient.post<ApiEnvelope<GenerateLessonsPreviewResult>>(
      '/recurring-schedules/generate/preview',
      payload,
    );
    return res.data.data;
  },

  async generateLessons(
    payload: GenerateLessonsPayload,
  ): Promise<GenerateLessonsResult> {
    const res = await apiClient.post<ApiEnvelope<GenerateLessonsResult>>(
      '/recurring-schedules/generate',
      payload,
    );
    return res.data.data;
  },

  async listGenerationAttempts(params?: {
    result?: string;
    student_id?: string;
    page?: number;
    page_size?: number;
  }): Promise<PaginatedResponse<ScheduleGenerationAttemptItem>> {
    const res = await apiClient.get<
      ApiEnvelope<PaginatedResponse<ScheduleGenerationAttemptItem>>
    >('/schedule-generation-attempts', { params });
    return res.data.data;
  },
};
