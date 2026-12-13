import { apiClient } from '@/lib/api-client';
import type {
  AdminBroadcast,
  BroadcastDisplayStyle,
  BroadcastTutorOption,
  CreateBroadcastInput,
} from '../types/broadcast.types';

interface ApiEnvelope<T> {
  data: T;
  message?: string;
}

export const broadcastsService = {
  async listTutors(signal?: AbortSignal): Promise<BroadcastTutorOption[]> {
    const res = await apiClient.get<ApiEnvelope<BroadcastTutorOption[]>>(
      '/broadcasts/tutors',
      { signal },
    );
    return res.data.data;
  },

  async listHistory(
    displayStyle?: BroadcastDisplayStyle,
    signal?: AbortSignal,
  ): Promise<AdminBroadcast[]> {
    const res = await apiClient.get<ApiEnvelope<AdminBroadcast[]>>(
      '/broadcasts',
      {
        params: displayStyle ? { display_style: displayStyle } : undefined,
        signal,
      },
    );
    return res.data.data;
  },

  async create(input: CreateBroadcastInput): Promise<AdminBroadcast> {
    const res = await apiClient.post<ApiEnvelope<AdminBroadcast>>(
      '/broadcasts',
      input,
    );
    return res.data.data;
  },

  async update(
    id: string,
    input: CreateBroadcastInput,
  ): Promise<AdminBroadcast> {
    const res = await apiClient.patch<ApiEnvelope<AdminBroadcast>>(
      `/broadcasts/${id}`,
      input,
    );
    return res.data.data;
  },

  async toggleStatus(id: string, is_active: boolean): Promise<AdminBroadcast> {
    const res = await apiClient.patch<ApiEnvelope<AdminBroadcast>>(
      `/broadcasts/${id}/status`,
      { is_active },
    );
    return res.data.data;
  },

  async uploadImage(file: File): Promise<{ url: string; key: string }> {
    const form = new FormData();
    form.append('file', file);
    const res = await apiClient.post<ApiEnvelope<{ url: string; key: string }>>(
      '/broadcasts/image',
      form,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
    return res.data.data;
  },

  async deleteImage(key: string): Promise<void> {
    await apiClient.delete('/broadcasts/image', { params: { key } });
  },

  async listActive(signal?: AbortSignal): Promise<AdminBroadcast[]> {
    const res = await apiClient.get<ApiEnvelope<AdminBroadcast[]>>(
      '/broadcasts/active',
      { signal },
    );
    return res.data.data;
  },

  async acknowledge(id: string): Promise<{ acknowledged: boolean }> {
    const res = await apiClient.post<ApiEnvelope<{ acknowledged: boolean }>>(
      `/broadcasts/${id}/ack`,
    );
    return res.data.data;
  },
};
