import { apiClient } from '@/lib/api-client';
import type { ApiResponse } from '@/types/api.types';
import type { UploadedImage } from '../types/media.types';
const imageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
export const mediaService = {
  async upload(file: File, signal?: AbortSignal) {
    if (
      !imageTypes.includes(file.type) ||
      !file.size ||
      file.size > 5 * 1024 * 1024
    )
      throw new Error('Chọn ảnh JPEG, PNG, WebP hoặc GIF, tối đa 5 MB.');
    const form = new FormData();
    form.append('file', file);
    return (
      await apiClient.post<ApiResponse<UploadedImage>>('/media/upload', form, {
        signal,
      })
    ).data.data;
  },
  async delete(key: string) {
    await apiClient.delete('/media', { params: { key } });
  },
};
