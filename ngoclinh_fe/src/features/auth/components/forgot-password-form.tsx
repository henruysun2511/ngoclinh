'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, KeyRound, Lock, Mail, MailCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ApiError } from '@/lib/api-error';
import { applyFormApiError } from '@/lib/form-error';
import {
  forgotPasswordSchema,
  resetPasswordOtpSchema,
} from '../schemas/auth.schema';
import {
  useForgotPasswordMutation,
  useResetPasswordMutation,
} from '../queries/useAuthQuery';
import type { z } from 'zod';

const RESEND_COOLDOWN_SECONDS = 30;
type ResetOtpInput = z.infer<typeof resetPasswordOtpSchema>;

export function ForgotPasswordForm() {
  const router = useRouter();
  const [sentEmail, setSentEmail] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);

  const forgotMutation = useForgotPasswordMutation();
  const resetMutation = useResetPasswordMutation();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<{ login_email: string }>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { login_email: '' },
  });

  const resetForm = useForm<ResetOtpInput>({
    resolver: zodResolver(resetPasswordOtpSchema),
    defaultValues: {
      login_email: '',
      otp: '',
      new_password: '',
      confirm_password: '',
    },
  });

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  async function submitEmail(input: { login_email: string }) {
    try {
      await forgotMutation.mutateAsync(input.login_email);
      setSentEmail(input.login_email);
      resetForm.setValue('login_email', input.login_email);
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (error) {
      applyFormApiError(
        error,
        setError,
        ['login_email'],
        error instanceof ApiError && error.status === 429
          ? 'Bạn thao tác quá nhanh. Vui lòng đợi một lát rồi thử lại.'
          : 'Không thể gửi mã OTP.',
      );
    }
  }

  async function submitReset(input: ResetOtpInput) {
    try {
      await resetMutation.mutateAsync(input);
      router.replace('/login');
    } catch (error) {
      applyFormApiError(
        error,
        resetForm.setError,
        ['otp', 'new_password', 'confirm_password'],
        'Mã OTP không hợp lệ hoặc đã hết hạn.',
      );
    }
  }

  return (
    <div className="grid gap-4">
      {sentEmail ? (
        <div className="grid gap-4">
          <div
            role="status"
            className="flex items-start gap-3 border-2 border-border bg-mint/30 p-3.5 text-xs"
          >
            <MailCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
            <div>
              <p className="font-bold">Mã OTP 6 chữ số đã được gửi!</p>
              <p className="mt-0.5 leading-5 text-muted-foreground">
                Kiểm tra hộp thư (và thư mục spam) của{' '}
                <span className="font-semibold text-foreground">{sentEmail}</span>.
              </p>
            </div>
          </div>

          <form
            method="post"
            noValidate
            className="grid gap-4"
            onSubmit={resetForm.handleSubmit(submitReset)}
          >
            <input type="hidden" {...resetForm.register('login_email')} />

            <label htmlFor="otp" className="grid gap-1.5 text-sm font-bold">
              Mã OTP (6 chữ số)
              <div className="flex min-w-0 items-center border-2 border-border bg-white shadow-[3px_3px_0_var(--primary)] focus-within:outline-[3px] focus-within:outline-ring focus-within:outline-offset-[3px]">
                <span className="flex pl-3 text-muted-foreground" aria-hidden="true">
                  <KeyRound className="size-5" />
                </span>
                <input
                  id="otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  autoComplete="one-time-code"
                  placeholder="Nhập 6 chữ số OTP"
                  className="w-full min-w-0 border-0 bg-transparent px-2.5 py-3 font-mono text-sm tracking-[0.25em] text-foreground outline-none! placeholder:font-sans placeholder:tracking-normal placeholder:text-muted-foreground"
                  {...resetForm.register('otp')}
                />
              </div>
              {resetForm.formState.errors.otp && (
                <span role="alert" className="text-[13px] font-semibold text-destructive">
                  {resetForm.formState.errors.otp.message}
                </span>
              )}
            </label>

            <label htmlFor="new_password" className="grid gap-1.5 text-sm font-bold">
              Mật khẩu mới
              <div className="flex min-w-0 items-center border-2 border-border bg-white shadow-[3px_3px_0_var(--primary)] focus-within:outline-[3px] focus-within:outline-ring focus-within:outline-offset-[3px]">
                <span className="flex pl-3 text-muted-foreground" aria-hidden="true">
                  <Lock className="size-5" />
                </span>
                <input
                  id="new_password"
                  type={showNewPwd ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Ít nhất 8 ký tự"
                  className="w-full min-w-0 border-0 bg-transparent px-2.5 py-3 text-sm text-foreground outline-none! placeholder:text-muted-foreground"
                  {...resetForm.register('new_password')}
                />
                <button
                  type="button"
                  className="flex items-center border-0 bg-transparent px-3 py-2.5 text-foreground cursor-pointer"
                  onClick={() => setShowNewPwd((v) => !v)}
                  aria-label={showNewPwd ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                >
                  {showNewPwd ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                </button>
              </div>
              {resetForm.formState.errors.new_password && (
                <span role="alert" className="text-[13px] font-semibold text-destructive">
                  {resetForm.formState.errors.new_password.message}
                </span>
              )}
            </label>

            <label htmlFor="confirm_password" className="grid gap-1.5 text-sm font-bold">
              Xác nhận mật khẩu mới
              <div className="flex min-w-0 items-center border-2 border-border bg-white shadow-[3px_3px_0_var(--primary)] focus-within:outline-[3px] focus-within:outline-ring focus-within:outline-offset-[3px]">
                <span className="flex pl-3 text-muted-foreground" aria-hidden="true">
                  <Lock className="size-5" />
                </span>
                <input
                  id="confirm_password"
                  type={showConfirmPwd ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Nhập lại mật khẩu mới"
                  className="w-full min-w-0 border-0 bg-transparent px-2.5 py-3 text-sm text-foreground outline-none! placeholder:text-muted-foreground"
                  {...resetForm.register('confirm_password')}
                />
                <button
                  type="button"
                  className="flex items-center border-0 bg-transparent px-3 py-2.5 text-foreground cursor-pointer"
                  onClick={() => setShowConfirmPwd((v) => !v)}
                  aria-label={showConfirmPwd ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                >
                  {showConfirmPwd ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                </button>
              </div>
              {resetForm.formState.errors.confirm_password && (
                <span role="alert" className="text-[13px] font-semibold text-destructive">
                  {resetForm.formState.errors.confirm_password.message}
                </span>
              )}
            </label>

            <Button
              type="submit"
              loading={resetForm.formState.isSubmitting}
              className="w-full"
            >
              Đặt lại mật khẩu
            </Button>

            <div className="grid gap-2 sm:grid-cols-2">
              <Button
                type="button"
                variant="secondary"
                disabled={cooldown > 0 || isSubmitting}
                onClick={() => void submitEmail({ login_email: sentEmail })}
              >
                {cooldown > 0 ? `Gửi lại (${cooldown}s)` : 'Gửi lại OTP'}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setSentEmail(null)}
              >
                Đổi email khác
              </Button>
            </div>
          </form>
        </div>
      ) : (
        <form
          method="post"
          noValidate
          className="grid gap-4"
          onSubmit={handleSubmit(submitEmail)}
        >
          <label
            htmlFor="login_email"
            className="grid gap-1.5 text-sm font-bold"
          >
            Email đăng nhập
            <div className="flex min-w-0 items-center border-2 border-border bg-white shadow-[3px_3px_0_var(--primary)] focus-within:outline-[3px] focus-within:outline-ring focus-within:outline-offset-[3px]">
              <span
                className="flex pl-3 text-muted-foreground"
                aria-hidden="true"
              >
                <Mail className="size-5" />
              </span>
              <input
                id="login_email"
                type="email"
                autoComplete="email"
                placeholder="email@example.com"
                className="w-full min-w-0 border-0 bg-transparent px-2.5 py-3 text-sm text-foreground outline-none! placeholder:text-muted-foreground"
                aria-invalid={!!errors.login_email}
                aria-describedby={
                  errors.login_email ? 'login_email-error' : undefined
                }
                {...register('login_email')}
              />
            </div>
            {errors.login_email && (
              <span
                id="login_email-error"
                role="alert"
                className="text-[13px] font-semibold text-destructive"
              >
                {errors.login_email.message}
              </span>
            )}
          </label>

          <Button
            type="submit"
            disabled={isSubmitting}
            loading={isSubmitting}
            className="mt-1 w-full"
          >
            Gửi mã OTP
          </Button>
        </form>
      )}

      <Link
        href="/login"
        className="text-center text-xs font-semibold text-muted-foreground underline underline-offset-[3px]"
      >
        ← Trở về đăng nhập
      </Link>
    </div>
  );
}
