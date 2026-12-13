import { z } from 'zod';

export const passwordByteLength = (value: string) =>
  new TextEncoder().encode(value).length;

export const newPasswordSchema = z
  .string()
  .refine((value) => [...value].length >= 8, 'Mật khẩu phải có ít nhất 8 ký tự')
  .refine(
    (value) => passwordByteLength(value) <= 72,
    'Mật khẩu quá dài, vui lòng rút ngắn',
  );
