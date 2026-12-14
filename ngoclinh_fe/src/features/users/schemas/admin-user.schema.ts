import { z } from 'zod';
import { newPasswordSchema } from '@/features/auth/schemas/password.schema';

export const createUserSchema = z
  .object({
    login_email: z
      .string()
      .trim()
      .toLowerCase()
      .pipe(
        z
          .email('Email đăng nhập không hợp lệ')
          .max(254, 'Email tối đa 254 ký tự'),
      ),
    username: z
      .string()
      .trim()
      .toLowerCase()
      .refine(
        (value) => value === '' || /^[a-z0-9._-]{3,64}$/.test(value),
        'Tên đăng nhập chỉ gồm chữ thường, số, ., _, - (3–64 ký tự)',
      ),
    full_name: z
      .string()
      .trim()
      .min(1, 'Họ và tên không được để trống')
      .max(100, 'Họ và tên tối đa 100 ký tự'),
    role: z.enum(['admin', 'tutor']),
    password: newPasswordSchema,
    confirm_password: z.string().min(1, 'Vui lòng nhập lại mật khẩu'),
  })
  .refine((value) => value.password === value.confirm_password, {
    path: ['confirm_password'],
    message: 'Mật khẩu xác nhận không khớp',
  });

export type CreateUserFormValues = z.infer<typeof createUserSchema>;

export const updateUserCredentialsSchema = z.object({
  login_email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(
      z
        .email('Email đăng nhập không hợp lệ')
        .max(254, 'Email tối đa 254 ký tự'),
    ),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .refine(
      (value) => value === '' || /^[a-z0-9._-]{3,64}$/.test(value),
      'Tên đăng nhập chỉ gồm chữ thường, số, ., _, - (3–64 ký tự)',
    ),
});

export type UpdateUserCredentialsFormValues = z.infer<
  typeof updateUserCredentialsSchema
>;
