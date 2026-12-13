'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { extractErrorMessage } from '@/lib/api-error';
import { notificationsService } from '../services/notifications.service';
import type { NotificationType } from '../types/notifications.types';

export const notificationsKeys = {
  all: ['notifications'] as const,
  list: (params?: {
    type?: NotificationType;
    read?: boolean;
    from?: string;
    to?: string;
    page?: number;
  }) => [...notificationsKeys.all, 'list', params] as const,
  unreadCount: () => [...notificationsKeys.all, 'unread-count'] as const,
};

export function useNotificationsQuery(params?: {
  type?: NotificationType;
  read?: boolean;
  from?: string;
  to?: string;
  page?: number;
  page_size?: number;
}) {
  return useQuery({
    queryKey: notificationsKeys.list(params),
    queryFn: () => notificationsService.listNotifications(params),
  });
}

export function useUnreadNotificationsCountQuery(enabled = true) {
  return useQuery({
    queryKey: notificationsKeys.unreadCount(),
    queryFn: () => notificationsService.getUnreadCount(),
    enabled,
    refetchInterval: 60_000,
  });
}

export function useSyncRemindersMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => notificationsService.syncReminders(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationsKeys.all });
      toast.success('Đã kiểm tra nhắc nhở mới.');
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error, 'Không thể kiểm tra nhắc nhở.'));
    },
  });
}

export function useMarkNotificationReadMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => notificationsService.markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationsKeys.all });
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error, 'Không thể đánh dấu đã đọc.'));
    },
  });
}

export function useMarkAllNotificationsReadMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => notificationsService.markAllAsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationsKeys.all });
      toast.success('Đã đánh dấu đọc tất cả thông báo.');
    },
    onError: (error) => {
      toast.error(extractErrorMessage(error, 'Không thể đánh dấu đọc tất cả.'));
    },
  });
}
