import { z } from 'zod';
import { newPasswordSchema, passwordByteLength } from './password.schema';
const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email('Email không hợp lệ').max(254, 'Email tối đa 254 ký tự'));
const loginIdentifier = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, 'Email hoặc tên đăng nhập tối đa 254 ký tự')
  .refine(
    (value) =>
      z.email().safeParse(value).success || /^[a-z0-9._-]{3,64}$/.test(value),
    'Email hoặc tên đăng nhập không hợp lệ',
  );
const newPassword = newPasswordSchema;
export const loginSchema = z.object({
  login_email: loginIdentifier,
  password: z
    .string()
    .min(1, 'Vui lòng nhập mật khẩu')
    .refine(
      (value) => passwordByteLength(value) <= 72,
      'Mật khẩu quá dài, vui lòng rút ngắn',
    ),
});
export const forgotPasswordSchema = z.object({ login_email: email });
export const resetPasswordSchema = z
  .object({ new_password: newPassword, confirm_password: z.string() })
  .refine((value) => value.new_password === value.confirm_password, {
    path: ['confirm_password'],
    message: 'Mật khẩu xác nhận không khớp',
  });
export const resetPasswordOtpSchema = z
  .object({
    login_email: email,
    otp: z
      .string()
      .trim()
      .regex(/^\d{6}$/, 'Mã OTP gồm đúng 6 chữ số'),
    new_password: newPassword,
    confirm_password: z.string(),
  })
  .refine((value) => value.new_password === value.confirm_password, {
    path: ['confirm_password'],
    message: 'Mật khẩu xác nhận không khớp',
  });
export const changePasswordSchema = z
  .object({
    current_password: loginSchema.shape.password,
    new_password: newPassword,
    confirm_password: z.string(),
  })
  .refine((value) => value.new_password === value.confirm_password, {
    path: ['confirm_password'],
    message: 'Mật khẩu xác nhận không khớp',
  });
export type LoginInput = z.infer<typeof loginSchema>;
