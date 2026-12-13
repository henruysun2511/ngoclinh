import { apiClient } from '@/lib/api-client';
import type { PaginatedResponse } from '@/features/schedule/types/schedule.types';
import type {
  TaskDetail,
  TaskHistoryItem,
  TaskInput,
  TaskListResponse,
  TaskQuery,
  TaskStatus,
  TaskSummary,
} from '../types/tasks.types';

interface ApiEnvelope<T> {
  data: T;
}
export const tasksService = {
  async list(
    params: TaskQuery,
    signal?: AbortSignal,
  ): Promise<TaskListResponse> {
    return (
      await apiClient.get<ApiEnvelope<TaskListResponse>>('/tasks', {
        params,
        signal,
      })
    ).data.data;
  },
  async summary(params: TaskQuery): Promise<TaskSummary> {
    return (
      await apiClient.get<ApiEnvelope<TaskSummary>>('/tasks/summary', {
        params,
      })
    ).data.data;
  },
  async detail(id: string): Promise<TaskDetail> {
    return (await apiClient.get<ApiEnvelope<TaskDetail>>(`/tasks/${id}`)).data
      .data;
  },
  async history(
    id: string,
    page = 1,
  ): Promise<PaginatedResponse<TaskHistoryItem>> {
    return (
      await apiClient.get<ApiEnvelope<PaginatedResponse<TaskHistoryItem>>>(
        `/tasks/${id}/history`,
        { params: { page, page_size: 10 } },
      )
    ).data.data;
  },
  async create(
    input: TaskInput & { request_key: string; status: 'TODO' | 'IN_PROGRESS' },
  ): Promise<TaskDetail> {
    return (await apiClient.post<ApiEnvelope<TaskDetail>>('/tasks', input)).data
      .data;
  },
  async update(
    id: string,
    input: Partial<TaskInput> & { row_version: number },
  ): Promise<TaskDetail> {
    return (
      await apiClient.patch<ApiEnvelope<TaskDetail>>(`/tasks/${id}`, input)
    ).data.data;
  },
  async status(
    id: string,
    input: {
      status: TaskStatus;
      row_version: number;
      reason?: string;
      confirm_incomplete?: boolean;
    },
  ): Promise<TaskDetail> {
    return (
      await apiClient.patch<ApiEnvelope<TaskDetail>>(
        `/tasks/${id}/status`,
        input,
      )
    ).data.data;
  },
  async remove(id: string, rowVersion: number): Promise<void> {
    await apiClient.delete(`/tasks/${id}`, {
      data: { row_version: rowVersion, confirmed: true },
    });
  },
};
