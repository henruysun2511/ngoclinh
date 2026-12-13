'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { extractErrorMessage } from '@/lib/api-error';
import { broadcastsService } from '../services/broadcasts.service';
import type {
  BroadcastDisplayStyle,
  CreateBroadcastInput,
} from '../types/broadcast.types';

export const broadcastKeys = {
  all: ['broadcasts'] as const,
  tutors: () => [...broadcastKeys.all, 'tutors'] as const,
  history: (displayStyle?: BroadcastDisplayStyle) =>
    [...broadcastKeys.all, 'history', displayStyle ?? 'ALL'] as const,
  active: () => [...broadcastKeys.all, 'active'] as const,
};

export function useBroadcastTutorsQuery(enabled = true) {
  return useQuery({
    queryKey: broadcastKeys.tutors(),
    queryFn: ({ signal }) => broadcastsService.listTutors(signal),
    enabled,
  });
}

export function useBroadcastHistoryQuery(
  enabled = true,
  displayStyle?: BroadcastDisplayStyle,
) {
  return useQuery({
    queryKey: broadcastKeys.history(displayStyle),
    queryFn: ({ signal }) => broadcastsService.listHistory(displayStyle, signal),
    enabled,
  });
}

export function useActiveBroadcastsQuery(enabled = true) {
  return useQuery({
    queryKey: broadcastKeys.active(),
    queryFn: ({ signal }) => broadcastsService.listActive(signal),
    enabled,
  });
}

export function useCreateBroadcastMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateBroadcastInput) =>
      broadcastsService.create(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: broadcastKeys.all });
      toast.success('Đã gửi thông điệp tới người nhận.');
    },
    onError: (err) => {
      toast.error(extractErrorMessage(err, 'Không thể gửi thông điệp.'));
    },
  });
}

export function useUpdateBroadcastMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: CreateBroadcastInput }) =>
      broadcastsService.update(id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: broadcastKeys.all });
      toast.success('Đã cập nhật và gửi lại thông điệp.');
    },
    onError: (err) => {
      toast.error(extractErrorMessage(err, 'Không thể cập nhật thông điệp.'));
    },
  });
}

export function useToggleBroadcastStatusMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, is_active }: { id: string; is_active: boolean }) =>
      broadcastsService.toggleStatus(id, is_active),
    onSuccess: (updated) => {
      void queryClient.invalidateQueries({ queryKey: broadcastKeys.all });
      toast.success(
        updated.is_active
          ? 'Đã bật lại thông điệp.'
          : 'Đã thu hồi thông điệp khỏi màn hình người nhận.',
      );
    },
    onError: (err) => {
      toast.error(extractErrorMessage(err, 'Không thể cập nhật trạng thái.'));
    },
  });
}

export function useUploadBroadcastImageMutation() {
  return useMutation({
    mutationFn: (file: File) => broadcastsService.uploadImage(file),
    onError: (err) => {
      toast.error(extractErrorMessage(err, 'Không thể tải ảnh thông điệp.'));
    },
  });
}

export function useDeleteBroadcastImageMutation() {
  return useMutation({
    mutationFn: (key: string) => broadcastsService.deleteImage(key),
  });
}

export function useAcknowledgeBroadcastMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => broadcastsService.acknowledge(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: broadcastKeys.active() });
    },
    onError: (err) => {
      toast.error(extractErrorMessage(err, 'Không thể đóng thông điệp này.'));
    },
  });
}
