'use client';

import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { extractErrorMessage } from '@/lib/api-error';
import { mediaService } from '../services/media.service';
import type { UploadedImage } from '../types/media.types';

export const mediaKeys = {
  all: ['media'] as const,
};

export function useUploadMediaMutation() {
  return useMutation<UploadedImage, Error, File>({
    mutationFn: (file) => mediaService.upload(file),
    onError: (err) => {
      toast.error('Tải ảnh lên thất bại', {
        description: extractErrorMessage(
          err,
          'Không thể tải ảnh lên máy chủ. Vui lòng thử lại.',
        ),
      });
    },
  });
}

export function useDeleteMediaMutation() {
  return useMutation<void, Error, string>({
    mutationFn: (key) => mediaService.delete(key),
    onError: (err) => {
      console.warn('Lỗi khi xóa media khỏi kho lưu trữ:', err);
    },
  });
}
