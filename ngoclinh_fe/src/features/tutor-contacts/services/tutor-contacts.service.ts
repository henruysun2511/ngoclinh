import { env } from '@/config/env';
import { apiClient } from '@/lib/api-client';
import type { ApiResponse } from '@/types/api.types';
import type {
  SubmitPublicContactInput,
  TutorContactItem,
  TutorContactListResponse,
  TutorContactStatus,
} from '../types/tutor-contact.types';

export const tutorContactsService = {
  async submitPublic(payload: SubmitPublicContactInput): Promise<{
    id: string;
    created_at: string;
  }> {
    const res = await fetch(`${env.API_URL}/public/tutor-contacts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error('Không thể gửi yêu cầu tư vấn lúc này.');
    }
    const json = (await res.json()) as ApiResponse<{
      id: string;
      created_at: string;
    }>;
    return json.data;
  },

  async listMine(
    params: { status?: TutorContactStatus | ''; search?: string; page?: number; limit?: number },
    signal?: AbortSignal,
  ): Promise<TutorContactListResponse> {
    return (
      await apiClient.get<ApiResponse<TutorContactListResponse>>(
        '/tutor-contacts',
        {
          signal,
          params: {
            ...(params.status ? { status: params.status } : {}),
            ...(params.search?.trim() ? { search: params.search.trim() } : {}),
            page: params.page ?? 1,
            limit: params.limit ?? 15,
          },
        },
      )
    ).data.data;
  },

  async updateMine(
    id: string,
    payload: { status: TutorContactStatus; tutor_note?: string },
  ): Promise<TutorContactItem> {
    return (
      await apiClient.patch<ApiResponse<TutorContactItem>>(
        `/tutor-contacts/${id}`,
        payload,
      )
    ).data.data;
  },

  async deleteMine(id: string): Promise<{ deleted: boolean; id: string }> {
    return (
      await apiClient.delete<ApiResponse<{ deleted: boolean; id: string }>>(
        `/tutor-contacts/${id}`,
      )
    ).data.data;
  },
};
