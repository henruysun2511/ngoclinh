'use client';

import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import { extractErrorMessage } from '@/lib/api-error';
import { tasksService } from '../services/tasks.service';
import type { TaskInput, TaskQuery, TaskStatus } from '../types/tasks.types';

export const tasksKeys = {
  all: ['tasks'] as const,
  list: (query: TaskQuery) => ['tasks', 'list', query] as const,
  detail: (id: string) => ['tasks', 'detail', id] as const,
};
export function useTasksQuery(params: TaskQuery, enabled = true) {
  return useQuery({
    queryKey: tasksKeys.list(params),
    queryFn: ({ signal }) => tasksService.list(params, signal),
    enabled,
  });
}
export function useTaskColumnQuery(params: TaskQuery) {
  return useInfiniteQuery({
    queryKey: ['tasks', 'column', params],
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) =>
      tasksService.list({ ...params, page: pageParam, page_size: 12 }, signal),
    getNextPageParam: (last) =>
      last.page * last.page_size < last.total ? last.page + 1 : undefined,
  });
}
export function useTasksSummaryQuery(params: TaskQuery) {
  return useQuery({
    queryKey: ['tasks', 'summary', params],
    queryFn: () => tasksService.summary(params),
  });
}
export function useTaskDetailQuery(id: string | null) {
  return useQuery({
    queryKey: tasksKeys.detail(id ?? ''),
    queryFn: () => tasksService.detail(id!),
    enabled: Boolean(id),
  });
}
export function useTaskHistoryQuery(id: string, page = 1) {
  return useQuery({
    queryKey: ['tasks', 'history', id, page],
    queryFn: () => tasksService.history(id, page),
    enabled: Boolean(id),
  });
}
export function useSaveTaskMutation(id?: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      input: TaskInput;
      row_version?: number;
      request_key?: string;
      status?: 'TODO' | 'IN_PROGRESS';
    }) =>
      id
        ? tasksService.update(id, {
            ...payload.input,
            row_version: payload.row_version!,
          })
        : tasksService.create({
            ...payload.input,
            request_key: payload.request_key!,
            status: payload.status ?? 'TODO',
          }),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: tasksKeys.all });
      toast.success(id ? 'Đã cập nhật công việc.' : 'Đã thêm công việc mới.');
    },
    onError: (error) =>
      toast.error(extractErrorMessage(error, 'Không thể lưu công việc.')),
  });
}
export function useTaskStatusMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      ...payload
    }: {
      id: string;
      status: TaskStatus;
      row_version: number;
      reason?: string;
      confirm_incomplete?: boolean;
    }) => tasksService.status(id, payload),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: tasksKeys.all });
      toast.success('Đã cập nhật trạng thái công việc.');
    },
    onError: (error) =>
      toast.error(extractErrorMessage(error, 'Không thể đổi trạng thái.')),
  });
}
export function useUpdateTaskMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: string;
      input: Partial<TaskInput> & { row_version: number };
    }) => tasksService.update(id, input),
    onSuccess: () => client.invalidateQueries({ queryKey: tasksKeys.all }),
    onError: (error) =>
      toast.error(extractErrorMessage(error, 'Không thể cập nhật công việc.')),
  });
}
export function useDeleteTaskMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, row_version }: { id: string; row_version: number }) =>
      tasksService.remove(id, row_version),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: tasksKeys.all });
      toast.success('Đã xóa công việc.');
    },
    onError: (error) =>
      toast.error(extractErrorMessage(error, 'Không thể xóa công việc.')),
  });
}
