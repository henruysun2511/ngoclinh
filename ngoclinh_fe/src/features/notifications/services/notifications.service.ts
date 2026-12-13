import { apiClient } from '@/lib/api-client';
import type {
  NotificationsListResponse,
  NotificationType,
} from '../types/notifications.types';

interface ApiEnvelope<T> {
  data: T;
  message?: string;
}

export const notificationsService = {
  async listNotifications(params?: {
    type?: NotificationType;
    read?: boolean;
    from?: string;
    to?: string;
    page?: number;
    page_size?: number;
  }): Promise<NotificationsListResponse> {
    const res = await apiClient.get<ApiEnvelope<NotificationsListResponse>>(
      '/notifications',
      { params },
    );
    return res.data.data;
  },

  async getUnreadCount(): Promise<{ count: number }> {
    const res = await apiClient.get<ApiEnvelope<{ count: number }>>(
      '/notifications/unread-count',
    );
    return res.data.data;
  },

  async syncReminders(): Promise<{ synced: boolean }> {
    const res = await apiClient.post<ApiEnvelope<{ synced: boolean }>>(
      '/notifications/sync',
    );
    return res.data.data;
  },

  async markAsRead(
    id: string,
  ): Promise<{ read_at: string; unread_count: number }> {
    const res = await apiClient.patch<
      ApiEnvelope<{ read_at: string; unread_count: number }>
    >(`/notifications/${id}/read`);
    return res.data.data;
  },

  async markAllAsRead(): Promise<{ unread_count: number }> {
    const res = await apiClient.post<ApiEnvelope<{ unread_count: number }>>(
      '/notifications/read-all',
    );
    return res.data.data;
  },
};
