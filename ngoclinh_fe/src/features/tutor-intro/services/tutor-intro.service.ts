import { env } from '@/config/env';
import { apiClient } from '@/lib/api-client';
import type { ApiResponse } from '@/types/api.types';
import type {
  CheckSlugResult,
  SaveTutorIntroInput,
  TutorIntroAdminData,
  TutorIntroPublicData,
} from '../types/tutor-intro.types';

export interface UploadedImageResult {
  key: string;
  url: string;
  size: number;
  mime_type: string;
  original_name: string;
}

export type PublicTutorFetchResult =
  | { status: 'ok'; data: TutorIntroPublicData }
  | { status: 'not_found' }
  | { status: 'error' };

export const tutorIntroService = {
  async getMine(signal?: AbortSignal): Promise<TutorIntroAdminData> {
    return (
      await apiClient.get<ApiResponse<TutorIntroAdminData>>('/tutor-intro/me', {
        signal,
      })
    ).data.data;
  },

  async saveMine(payload: SaveTutorIntroInput): Promise<TutorIntroAdminData> {
    return (
      await apiClient.put<ApiResponse<TutorIntroAdminData>>(
        '/tutor-intro/me',
        payload,
      )
    ).data.data;
  },

  async checkSlug(
    slug: string,
    signal?: AbortSignal,
  ): Promise<CheckSlugResult> {
    return (
      await apiClient.get<ApiResponse<CheckSlugResult>>(
        '/tutor-intro/check-slug',
        {
          params: { slug },
          signal,
        },
      )
    ).data.data;
  },

  async uploadImage(file: File): Promise<UploadedImageResult> {
    const form = new FormData();
    form.append('file', file);
    return (
      await apiClient.post<ApiResponse<UploadedImageResult>>(
        '/media/upload',
        form,
      )
    ).data.data;
  },

  async uploadVideo(file: File): Promise<UploadedImageResult> {
    const form = new FormData();
    form.append('file', file);
    return (
      await apiClient.post<ApiResponse<UploadedImageResult>>(
        '/media/upload-video',
        form,
      )
    ).data.data;
  },

  async deleteImage(key: string): Promise<void> {
    await apiClient.delete('/media', { params: { key } });
  },
};

export async function fetchPublicTutorIntro(
  slug: string,
): Promise<PublicTutorFetchResult> {
  try {
    const res = await fetch(
      `${env.API_URL}/public/tutors/${encodeURIComponent(slug)}`,
      { cache: 'no-store', signal: AbortSignal.timeout(6000) },
    );
    if (res.status === 404) return { status: 'not_found' };
    if (!res.ok) return { status: 'error' };
    const json = (await res.json()) as ApiResponse<TutorIntroPublicData>;
    if (!json?.data) return { status: 'not_found' };
    return { status: 'ok', data: json.data };
  } catch {
    return { status: 'error' };
  }
}

export async function fetchDefaultPublicTutorIntro(): Promise<TutorIntroPublicData | null> {
  try {
    const res = await fetch(`${env.API_URL}/public/tutors/default`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as ApiResponse<TutorIntroPublicData | null>;
    return json?.data ?? null;
  } catch {
    return null;
  }
}
