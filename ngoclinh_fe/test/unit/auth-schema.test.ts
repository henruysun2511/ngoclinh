import { describe, expect, it } from 'vitest';
import {
  changePasswordSchema,
  loginSchema,
  resetPasswordSchema,
  resetPasswordOtpSchema,
} from '@/features/auth/schemas/auth.schema';
import { createUserSchema } from '@/features/users/schemas/admin-user.schema';
import { safeReturnPath } from '@/features/auth/utils/return-path';
describe('Auth input contract', () => {
  it.each(['12345678', 'ắ'.repeat(8), '😀'.repeat(8)])(
    'accepts eight characters consistently for creating, changing and resetting passwords: %s',
    (password) => {
      expect(
        resetPasswordSchema.safeParse({
          new_password: password,
          confirm_password: password,
        }).success,
      ).toBe(true);
      expect(
        resetPasswordOtpSchema.safeParse({
          login_email: 'tutor@example.com',
          otp: '123456',
          new_password: password,
          confirm_password: password,
        }).success,
      ).toBe(true);
      expect(
        changePasswordSchema.safeParse({
          current_password: 'old',
          new_password: password,
          confirm_password: password,
        }).success,
      ).toBe(true);
      expect(
        createUserSchema.safeParse({
          login_email: 'tutor@example.com',
          username: '',
          full_name: 'Teacher',
          role: 'tutor',
          password,
          confirm_password: password,
        }).success,
      ).toBe(true);
    },
  );
  it.each(['1234567', 'ắ'.repeat(7), '😀'.repeat(4)])(
    'rejects fewer than eight characters even when their UTF-8 bytes exceed eight: %s',
    (password) => {
      expect(
        resetPasswordSchema.safeParse({
          new_password: password,
          confirm_password: password,
        }).success,
      ).toBe(false);
      expect(
        createUserSchema.safeParse({
          login_email: 'tutor@example.com',
          username: '',
          full_name: 'Teacher',
          role: 'tutor',
          password,
          confirm_password: password,
        }).success,
      ).toBe(false);
    },
  );
  it('checks UTF-8 bytes rather than character count', () => {
    expect(
      resetPasswordSchema.safeParse({
        new_password: 'ắ'.repeat(25),
        confirm_password: 'ắ'.repeat(25),
      }).success,
    ).toBe(false);
    expect(
      resetPasswordSchema.safeParse({
        new_password: 'ắ'.repeat(24),
        confirm_password: 'ắ'.repeat(24),
      }).success,
    ).toBe(true);
  });
  it('preserves password whitespace', () => {
    expect(
      loginSchema.parse({
        login_email: 'TUTOR@example.com',
        password: ' password ',
      }).password,
    ).toBe(' password ');
  });
  it('normalizes surrounding whitespace and letter case in email', () => {
    expect(
      loginSchema.parse({
        login_email: ' TUTOR@example.com ',
        password: 'test',
      }).login_email,
    ).toBe('tutor@example.com');
  });
  it('rejects mismatching confirmation', () => {
    const result = changePasswordSchema.safeParse({
      current_password: 'old',
      new_password: 'new-password-123',
      confirm_password: 'different',
    });
    expect(result.success).toBe(false);
    if (!result.success)
      expect(
        result.error.issues.some(
          (issue) => issue.path[0] === 'confirm_password',
        ),
      ).toBe(true);
  });
  it.each([
    'https://evil.example',
    '//evil.example',
    '/\\evil.example',
    '/%2f%2fevil.example',
    '/dashboard\nhttps://evil.example',
    null,
  ])('rejects unsafe redirect %s', (value) => {
    expect(safeReturnPath(value)).toBe('/dashboard');
  });
  it('preserves a known internal route', () => {
    expect(safeReturnPath('/profile/password')).toBe('/profile/password');
  });
});
