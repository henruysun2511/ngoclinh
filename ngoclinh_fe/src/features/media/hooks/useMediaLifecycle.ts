'use client';

import { useCallback, useRef } from 'react';
import {
  useDeleteMediaMutation,
  useUploadMediaMutation,
} from '../queries/useMediaQuery';
import type { UploadedImage } from '../types/media.types';

export interface MediaSelection {
  url: string | null;
  key: string | null;
}

export interface UseMediaLifecycleOptions {
  initialKey?: string | null;
  onChange: (next: MediaSelection) => void;
}

export interface MediaLifecycleController {
  upload: (file: File) => Promise<UploadedImage>;
  remove: () => Promise<void>;
  commit: () => Promise<void>;
  rollback: () => Promise<void>;
  isUploading: boolean;
}

/**
 * Quản lý vòng đời ảnh trên Cloudinary trong form:
 * 1. Upload đè trong phiên: tự động xóa ảnh tạm vừa upload trước đó.
 * 2. Gỡ ảnh: xóa ngay ảnh tạm (hoặc đánh dấu ảnh cũ từ DB để xóa khi commit).
 * 3. Rời trang chưa lưu (rollback): dọn sạch toàn bộ ảnh tạm đã upload.
 * 4. Lưu thành công (commit): giữ ảnh mới và xóa ảnh cũ khỏi Cloudinary.
 */
export function useMediaLifecycle({
  initialKey,
  onChange,
}: UseMediaLifecycleOptions): MediaLifecycleController {
  const transientKeys = useRef<Set<string>>(new Set());
  const oldKeyPendingDelete = useRef<string | null>(null);

  const { mutateAsync: uploadAsync, isPending: isUploading } =
    useUploadMediaMutation();
  const { mutateAsync: deleteAsync } = useDeleteMediaMutation();

  const upload = useCallback(
    async (file: File): Promise<UploadedImage> => {
      const result = await uploadAsync(file);

      if (transientKeys.current.size > 0) {
        for (const oldKey of transientKeys.current) {
          void deleteAsync(oldKey);
        }
        transientKeys.current.clear();
      }

      if (initialKey && initialKey !== result.key) {
        oldKeyPendingDelete.current = initialKey;
      }

      transientKeys.current.add(result.key);
      onChange({ url: result.url, key: result.key });

      return result;
    },
    [deleteAsync, initialKey, onChange, uploadAsync],
  );

  const remove = useCallback(async (): Promise<void> => {
    if (transientKeys.current.size > 0) {
      for (const key of transientKeys.current) {
        void deleteAsync(key);
      }
      transientKeys.current.clear();
    }

    if (initialKey) {
      oldKeyPendingDelete.current = initialKey;
    }

    onChange({ url: null, key: null });
  }, [deleteAsync, initialKey, onChange]);

  const commit = useCallback(async (): Promise<void> => {
    transientKeys.current.clear();
    if (oldKeyPendingDelete.current) {
      const keyToDelete = oldKeyPendingDelete.current;
      oldKeyPendingDelete.current = null;
      void deleteAsync(keyToDelete);
    }
  }, [deleteAsync]);

  const rollback = useCallback(async (): Promise<void> => {
    if (transientKeys.current.size > 0) {
      for (const key of transientKeys.current) {
        void deleteAsync(key);
      }
      transientKeys.current.clear();
    }
    oldKeyPendingDelete.current = null;
  }, [deleteAsync]);

  return {
    upload,
    remove,
    commit,
    rollback,
    isUploading,
  };
}
