'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { applyFormApiError } from '@/lib/form-error';
import { loginSchema, type LoginInput } from '../schemas/auth.schema';
import { useLoginMutation } from '../queries/useAuthQuery';
import { safeReturnPath } from '../utils/return-path';

export function LoginForm() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const loginMutation = useLoginMutation();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { login_email: '', password: '' },
  });

  async function submit(input: LoginInput) {
    try {
      await loginMutation.mutateAsync(input);
      router.replace(
        safeReturnPath(
          new URLSearchParams(window.location.search).get('returnTo'),
        ),
      );
    } catch (error) {
      applyFormApiError(
        error,
        setError,
        ['login_email', 'password'],
        'Đăng nhập thất bại.',
      );
    }
  }

  return (
    <form
      method="post"
      noValidate
      onSubmit={handleSubmit(submit)}
      className="grid gap-4"
    >
      <label htmlFor="login_email" className="grid gap-1.5 text-sm font-bold">
        Email hoặc tên đăng nhập
        <div className="flex min-w-0 items-center border-2 border-border bg-white shadow-[3px_3px_0_var(--primary)] focus-within:outline-[3px] focus-within:outline-ring focus-within:outline-offset-[3px]">
          <span className="flex pl-3 text-muted-foreground" aria-hidden="true">
            <Mail className="size-5" />
          </span>
          <input
            id="login_email"
            type="text"
            autoComplete="username"
            placeholder="adminmeo hoặc linh@example.com"
            className="w-full min-w-0 border-0 bg-white px-2.5 py-3 text-sm text-foreground outline-none! placeholder:text-muted-foreground"
            aria-invalid={!!errors.login_email}
            aria-describedby={
              errors.login_email ? 'login_email-error' : undefined
            }
            {...register('login_email')}
          />
        </div>
        {errors.login_email?.message && (
          <span
            id="login_email-error"
            role="alert"
            className="text-[13px] font-semibold text-destructive"
          >
            {errors.login_email.message}
          </span>
        )}
      </label>

      <label htmlFor="password" className="grid gap-1.5 text-sm font-bold">
        Mật khẩu
        <div className="flex min-w-0 items-center border-2 border-border bg-white shadow-[3px_3px_0_var(--primary)] focus-within:outline-[3px] focus-within:outline-ring focus-within:outline-offset-[3px]">
          <span className="flex pl-3 text-muted-foreground" aria-hidden="true">
            <Lock className="size-5" />
          </span>
          <input
            id="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Nhập mật khẩu"
            className="w-full min-w-0 border-0 bg-white px-2.5 py-3 text-sm text-foreground outline-none! placeholder:text-muted-foreground"
            aria-invalid={!!errors.password}
            aria-describedby={errors.password ? 'password-error' : undefined}
            {...register('password')}
          />
          <button
            type="button"
            className="flex items-center border-0 bg-transparent px-3 py-2.5 text-foreground"
            aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            aria-pressed={showPassword}
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? (
              <EyeOff className="size-[21px]" />
            ) : (
              <Eye className="size-[21px]" />
            )}
          </button>
        </div>
        {errors.password?.message && (
          <span
            id="password-error"
            role="alert"
            className="text-[13px] font-semibold text-destructive"
          >
            {errors.password.message}
          </span>
        )}
      </label>

      <div className="flex justify-end text-[13px]">
        <Link
          href="/forgot-password"
          className="py-0.5 font-bold text-pink-strong underline underline-offset-[3px]"
        >
          Quên mật khẩu?
        </Link>
      </div>

      {errors.root?.message && (
        <div role="alert" className="text-[13px] font-semibold text-destructive">
          {errors.root.message}
        </div>
      )}

      <Button
        type="submit"
        loading={isSubmitting}
        className="min-h-[50px] w-full text-[15px]"
      >
        Đăng nhập <span aria-hidden="true">→</span>
      </Button>
    </form>
  );
}
