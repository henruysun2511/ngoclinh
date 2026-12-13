import { createValidationPipe } from '@/common/pipes/validation.pipe';
import { LoginDto } from '@/modules/auth/dto/request/login.dto';
import { ChangePasswordDto } from '@/modules/auth/dto/request/change-password.dto';
import { UpdateProfileDto } from '@/modules/users/dto/request/update-profile.dto';
import { CreateUserDto } from '@/modules/users/dto/request/create-user.dto';
import { ResetPasswordDto } from '@/modules/auth/dto/request/reset-password.dto';

const pipe = createValidationPipe();

describe('Authentication input validation', () => {
  it.each(['12345678', 'ắ'.repeat(8), '😀'.repeat(8)])(
    'accepts eight characters through all new-password API entry points: %s',
    async (password) => {
      const next = { new_password: password, confirm_password: password };
      await expect(
        pipe.transform(
          { current_password: 'old', ...next },
          { type: 'body', metatype: ChangePasswordDto },
        ),
      ).resolves.toMatchObject(next);
      await expect(
        pipe.transform(
          { login_email: 'teacher@example.com', otp: '123456', ...next },
          { type: 'body', metatype: ResetPasswordDto },
        ),
      ).resolves.toMatchObject(next);
      await expect(
        pipe.transform(
          {
            login_email: 'teacher@example.com',
            full_name: 'Teacher',
            password,
            confirm_password: password,
          },
          { type: 'body', metatype: CreateUserDto },
        ),
      ).resolves.toMatchObject({ password });
    },
  );
  it.each(['1234567', 'ắ'.repeat(7), '😀'.repeat(4)])(
    'rejects short passwords based on characters rather than bytes: %s',
    async (password) => {
      await expect(
        pipe.transform(
          {
            current_password: 'old',
            new_password: password,
            confirm_password: password,
          },
          { type: 'body', metatype: ChangePasswordDto },
        ),
      ).rejects.toThrow();
      await expect(
        pipe.transform(
          {
            login_email: 'teacher@example.com',
            full_name: 'Teacher',
            password,
            confirm_password: password,
          },
          { type: 'body', metatype: CreateUserDto },
        ),
      ).rejects.toThrow();
    },
  );
  it('normalizes email while preserving the exact password', async () => {
    const dto = await pipe.transform(
      {
        login_email: ' Teacher@Example.com ',
        password: ' Password with spaces ',
      },
      { type: 'body', metatype: LoginDto },
    );
    expect(dto.login_email).toBe('teacher@example.com');
    expect(dto.password).toBe(' Password with spaces ');
  });

  it('does not coerce a numeric password into a string', async () => {
    await expect(
      pipe.transform(
        { login_email: 'teacher@example.com', password: 123456789012 },
        { type: 'body', metatype: LoginDto },
      ),
    ).rejects.toThrow();
  });

  it('rejects login passwords past the bcrypt byte boundary', async () => {
    await expect(
      pipe.transform(
        { login_email: 'teacher@example.com', password: 'a'.repeat(73) },
        { type: 'body', metatype: LoginDto },
      ),
    ).rejects.toThrow();
  });

  it.each(['login_email', 'password_hash', 'is_active', 'id', 'role'])(
    'rejects changing protected profile field %s',
    async (field) => {
      await expect(
        pipe.transform(
          { full_name: 'Teacher', row_version: 1, [field]: 'injected' },
          { type: 'body', metatype: UpdateProfileDto },
        ),
      ).rejects.toThrow();
    },
  );

  it('allows clearing optional profile fields and trims editable strings', async () => {
    const dto = await pipe.transform(
      {
        full_name: ' Teacher ',
        phone: null,
        contact_email: null,
        row_version: 1,
      },
      { type: 'body', metatype: UpdateProfileDto },
    );
    expect(dto).toMatchObject({
      full_name: 'Teacher',
      phone: null,
      contact_email: null,
      row_version: 1,
    });
  });

  it.each(['', '   ', null, 123])(
    'rejects an invalid full name: %s',
    async (full_name) => {
      await expect(
        pipe.transform(
          { full_name, row_version: 1 },
          { type: 'body', metatype: UpdateProfileDto },
        ),
      ).rejects.toThrow();
    },
  );

  it('rejects passwords longer than the bcrypt byte limit even if below 72 characters', async () => {
    const password = 'ấ'.repeat(25);
    expect(password.length).toBeLessThan(72);
    await expect(
      pipe.transform(
        {
          current_password: 'old',
          new_password: password,
          confirm_password: password,
        },
        { type: 'body', metatype: ChangePasswordDto },
      ),
    ).rejects.toThrow();
  });
});
