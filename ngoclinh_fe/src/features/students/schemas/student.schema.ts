import { z } from 'zod';

const phoneField = z
  .string()
  .trim()
  .refine(
    (value) => value === '' || /^\+?[0-9][0-9 ()-]{5,30}[0-9]$/.test(value),
    'Số điện thoại không hợp lệ',
  )
  .max(32, 'Số điện thoại tối đa 32 ký tự');

const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .refine(
    (value) => value === '' || z.email().safeParse(value).success,
    'Email không hợp lệ',
  )
  .max(254, 'Email tối đa 254 ký tự');

export const studentFormSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập họ tên học sinh')
    .max(100, 'Họ tên tối đa 100 ký tự'),
  class_name: z.string().trim().max(100, 'Lớp tối đa 100 ký tự'),
  subject: z.string().trim().max(150, 'Môn học tối đa 150 ký tự'),
  start_date: z.string().trim(),
  student_phone: phoneField,
  student_email: emailField,
  guardian_name: z.string().trim().max(100, 'Tên phụ huynh tối đa 100 ký tự'),
  guardian_phone: phoneField,
  guardian_email: emailField,
  notes: z.string().trim().max(2000, 'Ghi chú tối đa 2000 ký tự'),
  initial_fee_amount: z
    .string()
    .trim()
    .refine(
      (value) =>
        value === '' ||
        (/^\d+$/.test(value) &&
          Number(value) >= 0 &&
          Number(value) <= 100_000_000),
      'Mức phí phải là số nguyên từ 0 đến 100.000.000 đ',
    ),
  initial_fee_valid_from: z.string().trim(),
});

export type StudentFormValues = z.infer<typeof studentFormSchema>;

export const studentStatusSchema = z.object({
  status: z.enum(['ACTIVE', 'PAUSED', 'STOPPED']),
  effective_from: z.string().trim().min(1, 'Vui lòng chọn ngày hiệu lực'),
  reason: z.string().trim().max(500, 'Lý do tối đa 500 ký tự'),
});

export type StudentStatusFormValues = z.infer<typeof studentStatusSchema>;

export const studentFeeRateSchema = z.object({
  amount: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập mức học phí')
    .refine(
      (value) =>
        /^\d+$/.test(value) &&
        Number(value) >= 0 &&
        Number(value) <= 100_000_000,
      'Mức phí phải là số nguyên từ 0 đến 100.000.000 đ',
    ),
  valid_from: z.string().trim().min(1, 'Vui lòng chọn ngày hiệu lực'),
  reason: z.string().trim().max(500, 'Lý do tối đa 500 ký tự'),
});

export type StudentFeeRateFormValues = z.infer<typeof studentFeeRateSchema>;
