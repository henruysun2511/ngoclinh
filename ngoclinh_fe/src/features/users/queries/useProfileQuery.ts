'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { extractErrorMessage } from '@/lib/api-error';
import { profileKey } from '@/features/auth/services/session';
import { useAuthStore } from '@/features/auth/store/useAuthStore';
import { userService } from '../services/user.service';
import type { UpdateProfileInput } from '../types/user.types';

export const profileKeys = {
  all: ['users'] as const,
  me: profileKey,
};

export function useProfile() {
  const status = useAuthStore((state) => state.status);
  return useQuery({
    queryKey: profileKeys.me,
    queryFn: ({ signal }) => userService.me(signal),
    enabled: status === 'authenticated',
    staleTime: 5 * 60 * 1000,
  });
}

export function useUpdateProfileMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateProfileInput) => userService.updateMe(input),
    onSuccess: (user) => {
      queryClient.setQueryData(profileKeys.me, user);
      void queryClient.invalidateQueries({ queryKey: profileKeys.me });
      toast.success('Đã lưu hồ sơ của bạn.');
    },
    onError: (err) => {
      toast.error('Cập nhật hồ sơ thất bại', {
        description: extractErrorMessage(
          err,
          'Không thể cập nhật hồ sơ, vui lòng thử lại.',
        ),
      });
    },
  });
}
