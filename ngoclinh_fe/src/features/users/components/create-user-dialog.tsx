'use client';

import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { SelectDropdown } from '@/components/ui/select';
import { applyFormApiError } from '@/lib/form-error';
import {
  createUserSchema,
  type CreateUserFormValues,
} from '../schemas/admin-user.schema';
import { useCreateAdminUserMutation } from '../queries/useAdminUsersQuery';

export function CreateUserDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const createMutation = useCreateAdminUserMutation();

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CreateUserFormValues>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      login_email: '',
      username: '',
      full_name: '',
      role: 'tutor',
      password: '',
      confirm_password: '',
    },
  });

  function handleOpenChange(nextOpen: boolean) {
    if (isSubmitting || createMutation.isPending) return;
    if (!nextOpen) reset();
    onOpenChange(nextOpen);
  }

  async function onSubmit(values: CreateUserFormValues) {
    try {
      await createMutation.mutateAsync({
        login_email: values.login_email,
        username: values.username || undefined,
        full_name: values.full_name,
        role: values.role,
        password: values.password,
        confirm_password: values.confirm_password,
      });
      reset();
      onOpenChange(false);
    } catch (error) {
      applyFormApiError(
        error,
        setError,
        [
          'login_email',
          'username',
          'full_name',
          'role',
          'password',
          'confirm_password',
        ],
        'Không thể cấp tài khoản.',
      );
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
      code="CẤP TÀI KHOẢN"
      title="Cấp tài khoản mới"
      description="Tạo tài khoản cho admin hoặc gia sư để đăng nhập vào hệ thống."
      footer={
        <>
          <Button
            type="button"
            variant="secondary"
            disabled={isSubmitting || createMutation.isPending}
            onClick={() => handleOpenChange(false)}
          >
            Đóng
          </Button>
          <Button
            type="submit"
            form="create-user-form"
            loading={isSubmitting || createMutation.isPending}
          >
            Cấp tài khoản
          </Button>
        </>
      }
    >
      <form
        id="create-user-form"
        method="post"
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 gap-3.5 sm:grid-cols-2"
      >
        <Field
          id="create-full_name"
          label="Họ và tên"
          error={errors.full_name?.message}
        >
          <Input
            id="create-full_name"
            type="text"
            placeholder="Nguyễn Ngọc Linh"
            aria-invalid={!!errors.full_name}
            {...register('full_name')}
          />
        </Field>

        <Field id="create-role" label="Vai trò" error={errors.role?.message}>
          <Controller
            control={control}
            name="role"
            render={({ field }) => (
              <SelectDropdown
                id="create-role"
                value={field.value}
                onChange={(value) =>
                  field.onChange(value as CreateUserFormValues['role'])
                }
                options={[
                  { value: 'tutor', label: 'Gia sư' },
                  { value: 'admin', label: 'Admin' },
                ]}
              />
            )}
          />
        </Field>

        <Field
          id="create-login_email"
          label="Email đăng nhập"
          error={errors.login_email?.message}
        >
          <Input
            id="create-login_email"
            type="email"
            placeholder="linh@example.com"
            aria-invalid={!!errors.login_email}
            {...register('login_email')}
          />
        </Field>

        <Field
          id="create-username"
          label="Tên đăng nhập (username)"
          hint="Tùy chọn. Chữ thường, số, ., _, -"
          error={errors.username?.message}
        >
          <Input
            id="create-username"
            type="text"
            placeholder="nlinh1210"
            aria-invalid={!!errors.username}
            {...register('username')}
          />
        </Field>

        <Field
          id="create-password"
          label="Mật khẩu ban đầu"
          hint="Ít nhất 8 ký tự."
          error={errors.password?.message}
        >
          <div className="relative">
            <Input
              id="create-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Nhập mật khẩu ban đầu"
              className="pr-12"
              aria-invalid={!!errors.password}
              {...register('password')}
            />
            <button
              type="button"
              className="absolute top-0 right-0 grid size-11 place-items-center text-muted-foreground"
              aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              aria-pressed={showPassword}
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>
        </Field>

        <Field
          id="create-confirm_password"
          label="Nhập lại mật khẩu"
          error={errors.confirm_password?.message}
        >
          <div className="relative">
            <Input
              id="create-confirm_password"
              type={showConfirm ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Nhập lại mật khẩu ban đầu"
              className="pr-12"
              aria-invalid={!!errors.confirm_password}
              {...register('confirm_password')}
            />
            <button
              type="button"
              className="absolute top-0 right-0 grid size-11 place-items-center text-muted-foreground"
              aria-label={showConfirm ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              aria-pressed={showConfirm}
              onClick={() => setShowConfirm((prev) => !prev)}
            >
              {showConfirm ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>
        </Field>

        {errors.root?.message && (
          <p
            role="alert"
            className="text-sm font-semibold text-destructive sm:col-span-2"
          >
            {errors.root.message}
          </p>
        )}
      </form>
    </Dialog>
  );
}
