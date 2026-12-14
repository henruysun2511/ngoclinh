'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { applyFormApiError } from '@/lib/form-error';
import { useUpdateUserCredentialsMutation } from '../queries/useAdminUsersQuery';
import {
  updateUserCredentialsSchema,
  type UpdateUserCredentialsFormValues,
} from '../schemas/admin-user.schema';
import type { AdminUser } from '../types/user.types';

export function EditUserCredentialsDialog({
  user,
  onOpenChange,
}: {
  user: AdminUser | null;
  onOpenChange: (open: boolean) => void;
}) {
  const mutation = useUpdateUserCredentialsMutation();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<UpdateUserCredentialsFormValues>({
    resolver: zodResolver(updateUserCredentialsSchema),
    defaultValues: {
      login_email: user?.login_email ?? '',
      username: user?.username ?? '',
    },
  });

  useEffect(() => {
    if (user) {
      reset({
        login_email: user.login_email,
        username: user.username ?? '',
      });
    }
  }, [user, reset]);

  const onSubmit = async (values: UpdateUserCredentialsFormValues) => {
    if (!user) return;
    try {
      await mutation.mutateAsync({
        id: user.id,
        input: {
          login_email: values.login_email,
          username: values.username ? values.username : null,
          row_version: user.row_version,
        },
      });
      onOpenChange(false);
    } catch (error) {
      applyFormApiError(
        error,
        setError,
        ['login_email', 'username'],
        'Không thể cập nhật thông tin đăng nhập.',
      );
    }
  };

  return (
    <Dialog
      open={Boolean(user)}
      onOpenChange={onOpenChange}
      title="Đổi email / tên đăng nhập"
      description={
        user
          ? `Tài khoản: ${user.full_name} — Thay đổi thông tin đăng nhập sẽ thu hồi phiên đăng nhập hiện tại của tài khoản này.`
          : undefined
      }
      footer={
        <>
          <Button
            type="button"
            variant="secondary"
            onClick={() => onOpenChange(false)}
          >
            Hủy
          </Button>
          <Button
            type="submit"
            form="edit-user-credentials-form"
            loading={mutation.isPending}
          >
            Lưu thay đổi
          </Button>
        </>
      }
    >
      <form
        id="edit-user-credentials-form"
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4"
        noValidate
      >
        <Field
          id="edit-user-login-email"
          label="Email đăng nhập"
          error={errors.login_email?.message}
        >
          <Input
            id="edit-user-login-email"
            type="email"
            placeholder="tutor@example.com"
            aria-invalid={!!errors.login_email}
            {...register('login_email')}
          />
        </Field>

        <Field
          id="edit-user-username"
          label="Tên đăng nhập (username)"
          hint="Chữ thường, số, ., _, - (3–64 ký tự). Để trống nếu muốn xóa username."
          error={errors.username?.message}
        >
          <Input
            id="edit-user-username"
            placeholder="nlinh1210"
            aria-invalid={!!errors.username}
            {...register('username')}
          />
        </Field>
      </form>
    </Dialog>
  );
}
