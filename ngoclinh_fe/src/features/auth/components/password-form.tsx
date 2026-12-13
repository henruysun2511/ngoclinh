'use client';

import Link from 'next/link';
import { startTransition, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, type UseFormRegisterReturn } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LoadingState } from '@/components/common/states';
import { ApiError } from '@/lib/api-error';
import { applyFormApiError } from '@/lib/form-error';
import {
  changePasswordSchema,
  resetPasswordSchema,
  loginSchema,
} from '../schemas/auth.schema';
import {
  useChangePasswordMutation,
  useResetPasswordMutation,
} from '../queries/useAuthQuery';

type PasswordValues = z.infer<typeof changePasswordSchema>;

interface PasswordInputFieldProps {
  id: string;
  label: string;
  autoComplete: string;
  placeholder?: string;
  hint?: string;
  error?: string;
  registration: UseFormRegisterReturn;
}

function PasswordInputField({
  id,
  label,
  autoComplete,
  placeholder,
  hint,
  error,
  registration,
}: PasswordInputFieldProps) {
  const [visible, setVisible] = useState(false);
  const describedBy = [hint ? `${id}-hint` : '', error ? `${id}-error` : '']
    .filter(Boolean)
    .join(' ');

  return (
    <label htmlFor={id} className="grid gap-1.5 text-sm font-bold">
      {label}
      <div className="flex min-w-0 items-center border-2 border-border bg-card shadow-[3px_3px_0_var(--primary)] focus-within:outline-[3px] focus-within:outline-ring focus-within:outline-offset-[3px]">
        <span className="flex pl-3 text-muted-foreground" aria-hidden="true">
          <Lock className="size-5" />
        </span>
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          placeholder={placeholder}
          className="w-full min-w-0 border-0 bg-transparent px-2.5 py-3 text-sm text-foreground outline-none! placeholder:text-muted-foreground"
          aria-invalid={!!error}
          aria-describedby={describedBy || undefined}
          {...registration}
        />
        <button
          type="button"
          className="flex items-center border-0 bg-transparent px-3 py-2.5 text-foreground"
          aria-label={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
          aria-pressed={visible}
          onClick={() => setVisible((prev) => !prev)}
        >
          {visible ? (
            <EyeOff className="size-[21px]" />
          ) : (
            <Eye className="size-[21px]" />
          )}
        </button>
      </div>
      {hint && (
        <span id={`${id}-hint`} className="text-xs font-normal text-muted-foreground">
          {hint}
        </span>
      )}
      {error && (
        <span
          id={`${id}-error`}
          role="alert"
          className="text-[13px] font-semibold text-destructive"
        >
          {error}
        </span>
      )}
    </label>
  );
}

export function PasswordForm({ mode }: { mode: 'change' | 'reset' }) {
  const router = useRouter();
  const token = useRef<string | null>(null);
  const [resetToken, setResetToken] = useState<string | null | undefined>(
    undefined,
  );
  const [tokenInvalidError, setTokenInvalidError] = useState(false);
  const changeMutation = useChangePasswordMutation();
  const resetMutation = useResetPasswordMutation();

  const schema = resetPasswordSchema.safeExtend({
    current_password:
      mode === 'change' ? loginSchema.shape.password : z.string(),
  });

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<PasswordValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      current_password: '',
      new_password: '',
      confirm_password: '',
    },
  });

  useEffect(() => {
    if (mode !== 'reset') return;
    if (!token.current) {
      const fromHash = new URLSearchParams(window.location.hash.slice(1)).get(
        'token',
      );
      const fromQuery = new URLSearchParams(window.location.search).get(
        'token',
      );
      token.current = fromHash || fromQuery;
    }
    const cleanSearch = new URLSearchParams(window.location.search);
    cleanSearch.delete('token');
    const qs = cleanSearch.toString();
    window.history.replaceState(
      null,
      '',
      window.location.pathname + (qs ? `?${qs}` : ''),
    );
    const value = token.current;
    startTransition(() => setResetToken(value));
  }, [mode]);

  if (mode === 'reset' && resetToken === undefined) {
    return <LoadingState label="Đang kiểm tra liên kết..." />;
  }

  if (
    mode === 'reset' &&
    (tokenInvalidError || !resetToken || !/^[a-f0-9]{64}$/.test(resetToken))
  ) {
    return (
      <div
        role="alert"
        className="grid gap-4 border-2 border-border bg-card p-5 text-sm"
      >
        <p className="leading-6">
          Liên kết khôi phục không hợp lệ hoặc đã hết hạn. Vui lòng yêu cầu một
          liên kết mới.
        </p>
        <Link
          href="/forgot-password"
          className="font-bold text-pink-strong underline underline-offset-[3px]"
        >
          Gửi lại hướng dẫn khôi phục →
        </Link>
        <Link
          href="/login"
          className="text-xs font-semibold text-muted-foreground underline underline-offset-[3px]"
        >
          ← Trở về đăng nhập
        </Link>
      </div>
    );
  }

  return (
    <form
      method="post"
      noValidate
      className="grid gap-4"
      onSubmit={handleSubmit(async (input) => {
        try {
          if (mode === 'change') {
            await changeMutation.mutateAsync(input);
          } else {
            router.replace('/forgot-password');
            return;
          }
          router.replace('/login');
        } catch (error) {
          if (
            error instanceof ApiError &&
            mode === 'reset' &&
            (error.fieldErrors?.token ||
              error.status === 400 ||
              error.status === 410)
          ) {
            setTokenInvalidError(true);
            return;
          }
          applyFormApiError(
            error,
            setError,
            ['current_password', 'new_password', 'confirm_password'],
            'Không thể cập nhật mật khẩu.',
          );
        }
      })}
    >
      {mode === 'change' && (
        <PasswordInputField
          id="current_password"
          label="Mật khẩu hiện tại"
          autoComplete="current-password"
          placeholder="Nhập mật khẩu hiện tại"
          error={errors.current_password?.message}
          registration={register('current_password')}
        />
      )}

      <PasswordInputField
        id="new_password"
        label="Mật khẩu mới"
        autoComplete="new-password"
        placeholder="Ít nhất 8 ký tự"
        hint="Ít nhất 8 ký tự."
        error={errors.new_password?.message}
        registration={register('new_password')}
      />

      <PasswordInputField
        id="confirm_password"
        label="Nhập lại mật khẩu mới"
        autoComplete="new-password"
        placeholder="Nhập lại mật khẩu mới"
        error={errors.confirm_password?.message}
        registration={register('confirm_password')}
      />

      {errors.root?.message && (
        <div
          role="alert"
          className="text-[13px] font-semibold text-destructive"
        >
          {errors.root.message}
        </div>
      )}

      <Button
        type="submit"
        loading={isSubmitting}
        className="min-h-[50px] w-full text-[15px]"
      >
        Lưu mật khẩu mới <span aria-hidden="true">→</span>
      </Button>

      {mode === 'reset' && (
        <Link
          href="/login"
          className="mt-1 text-center text-sm font-bold text-pink-strong underline underline-offset-[3px]"
        >
          ← Trở về đăng nhập
        </Link>
      )}
    </form>
  );
}
