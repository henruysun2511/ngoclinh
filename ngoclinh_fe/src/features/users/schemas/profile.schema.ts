import { z } from 'zod';

export const profileSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập họ tên')
    .max(100, 'Họ tên tối đa 100 ký tự'),
  phone: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || /^\+?[0-9][0-9 ()-]{5,30}[0-9]$/.test(value),
      'Số điện thoại không hợp lệ',
    )
    .max(32),
  contact_email: z
    .string()
    .trim()
    .toLowerCase()
    .refine(
      (value) => value === '' || z.email().safeParse(value).success,
      'Email liên hệ không hợp lệ',
    )
    .max(254),
});

export type ProfileInput = z.infer<typeof profileSchema>;
