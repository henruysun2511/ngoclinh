'use client';

import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import type { z } from 'zod';
import { extractErrorMessage } from '@/lib/api-error';
import type {
  LoginInput,
  changePasswordSchema,
  resetPasswordOtpSchema,
} from '../schemas/auth.schema';
import { authService } from '../services/auth.service';
import { applySession, clearSession } from '../services/session';

export const authKeys = {
  all: ['auth'] as const,
};

export function useLoginMutation() {
  return useMutation({
    mutationFn: (input: LoginInput) => authService.login(input),
    onSuccess: (session) => {
      clearSession();
      applySession(session);
      toast.success('Đăng nhập thành công!', {
        description: `Chào mừng ${session.user.full_name} trở lại.`,
      });
    },
    onError: (err) => {
      toast.error('Đăng nhập thất bại', {
        description: extractErrorMessage(
          err,
          'Tên đăng nhập hoặc mật khẩu không chính xác.',
        ),
      });
    },
  });
}

export function useLogoutMutation() {
  return useMutation({
    mutationFn: () => authService.logout(),
    onSettled: () => {
      clearSession();
      toast.info('Đã đăng xuất khỏi hệ thống.');
    },
  });
}

export function useForgotPasswordMutation() {
  return useMutation({
    mutationFn: (loginEmail: string) => authService.forgotPassword(loginEmail),
    onSuccess: () => {
      toast.success('Đã tiếp nhận yêu cầu khôi phục mật khẩu.');
    },
    onError: (err) => {
      toast.error('Không thể gửi yêu cầu khôi phục', {
        description: extractErrorMessage(err, 'Vui lòng thử lại sau ít phút.'),
      });
    },
  });
}

export function useResetPasswordMutation() {
  return useMutation({
    mutationFn: (input: z.infer<typeof resetPasswordOtpSchema>) =>
      authService.resetPassword(input),
    onSuccess: () => {
      clearSession();
      toast.success('Đã cập nhật mật khẩu. Vui lòng đăng nhập lại.');
    },
    onError: (err) => {
      toast.error('Đặt lại mật khẩu thất bại', {
        description: extractErrorMessage(err, 'Vui lòng thử lại.'),
      });
    },
  });
}

export function useChangePasswordMutation() {
  return useMutation({
    mutationFn: (input: z.infer<typeof changePasswordSchema>) =>
      authService.changePassword(input),
    onSuccess: () => {
      clearSession();
      toast.success('Đã cập nhật mật khẩu. Vui lòng đăng nhập lại.');
    },
    onError: (err) => {
      toast.error('Đổi mật khẩu thất bại', {
        description: extractErrorMessage(
          err,
          'Mật khẩu hiện tại không chính xác hoặc không hợp lệ.',
        ),
      });
    },
  });
}
