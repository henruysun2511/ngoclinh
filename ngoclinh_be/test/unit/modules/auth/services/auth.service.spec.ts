import { UserRole } from '@/common/enums/user-role.enum';
import { DataSource, EntityManager } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { AuthService } from '@/modules/auth/services/auth.service';
import { UserRepository } from '@/modules/users/repositories/user.repository';
import { UserMapper } from '@/modules/users/mapper/user.mapper';
import { AuthSessionRepository } from '@/modules/auth/repositories/auth-session.repository';
import { PasswordResetTokenRepository } from '@/modules/auth/repositories/password-reset-token.repository';
import { AuthRateLimitService } from '@/modules/auth/services/auth-rate-limit.service';
import { MailerService } from '@/infrastructures/mailer/mailer.service';
import { tokenHash } from '@/common/utils/token.util';
import { User } from '@/modules/users/entities/user.entity';

const userId = '53cc2081-1092-460e-934a-0f019ec9ee26';
const sessionId = 'f95174a1-2c14-4f8f-b4e4-49cbb9bfad92';
const password = 'Initial-password-2026';
const nextPassword = 'Changed-password-2026';

describe('AuthService credential rules (no database connection)', () => {
  let service: AuthService;
  let user: User;
  let passwordHash: string;
  const manager = {} as EntityManager;
  const users = {
    findForLogin: jest.fn(),
    findForUpdate: jest.fn(),
    findActiveByEmail: jest.fn(),
    updatePassword: jest.fn(),
  };
  const sessions = {
    create: jest.fn(),
    findByHash: jest.fn(),
    findById: jest.fn(),
    findWithUser: jest.fn(),
    rotate: jest.fn(),
    revoke: jest.fn(),
    revokeAll: jest.fn(),
  };
  const resets = {
    create: jest.fn(),
    findByHash: jest.fn(),
    revoke: jest.fn(),
    revokeAll: jest.fn(),
    markUsed: jest.fn(),
  };
  const mailer = { send: jest.fn() };
  const limits = { enforce: jest.fn(), consume: jest.fn() };
  const dataSource = { transaction: jest.fn() };
  const activeSession = () => ({
    id: sessionId,
    user_id: userId,
    revoked_at: null,
    expires_at: new Date(Date.now() + 60000),
    user,
  });

  beforeAll(async () => {
    passwordHash = await bcrypt.hash(password, 4);
  });
  beforeEach(() => {
    jest.resetAllMocks();
    user = Object.assign(new User(), {
      id: userId,
      login_email: 'teacher@example.com',
      full_name: 'Ngọc Linh',
      password_hash: passwordHash,
      is_active: true,
      role: UserRole.TUTOR,
      row_version: 1,
    });
    users.findForLogin.mockResolvedValue(user);
    users.findForUpdate.mockResolvedValue(user);
    users.findActiveByEmail.mockResolvedValue(user);
    sessions.findWithUser.mockResolvedValue(activeSession());
    sessions.findById.mockResolvedValue(activeSession());
    limits.consume.mockResolvedValue(true);
    mailer.send.mockResolvedValue(true);
    dataSource.transaction.mockImplementation(
      (callback: (value: EntityManager) => unknown) => callback(manager),
    );
    service = new AuthService(
      dataSource as unknown as DataSource,
      users as unknown as UserRepository,
      sessions as unknown as AuthSessionRepository,
      resets as unknown as PasswordResetTokenRepository,
      new UserMapper(),
      new JwtService({ secret: 'test-only-secret-at-least-32-characters' }),
      mailer as unknown as MailerService,
      limits as unknown as AuthRateLimitService,
    );
  });

  it('stores only the refresh hash and binds the access token to its session', async () => {
    sessions.create.mockImplementation(
      async (_id: string, _hash: string, expires: Date) => ({
        ...activeSession(),
        expires_at: expires,
      }),
    );
    const pair = await service.login(
      { login_email: user.login_email, password },
      '127.0.0.1',
    );
    expect(pair.refresh_token).toMatch(/^[a-f0-9]{64}$/);
    expect(sessions.create).toHaveBeenCalledWith(
      userId,
      tokenHash(pair.refresh_token),
      expect.any(Date),
      manager,
    );
    const payload = new JwtService().decode(pair.access_token);
    expect(payload).toMatchObject({
      sub: userId,
      sid: sessionId,
      iss: 'ngoclinh',
      aud: 'ngoclinh-api',
    });
    expect(pair.user).not.toHaveProperty('password_hash');
  });

  it('gives the same credentials error for unknown, locked, and incorrect-password accounts', async () => {
    for (const candidate of [null, { ...user, is_active: false }, user]) {
      users.findForLogin.mockResolvedValueOnce(candidate);
      await expect(
        service.login(
          { login_email: user.login_email, password: 'incorrect' },
          '127.0.0.1',
        ),
      ).rejects.toMatchObject({ code: 'INVALID_CREDENTIALS' });
    }
    expect(sessions.create).not.toHaveBeenCalled();
  });

  it('does not grant a session if the password changes during login', async () => {
    users.findForUpdate.mockResolvedValue({
      ...user,
      password_hash: 'different-hash',
    });
    await expect(
      service.login({ login_email: user.login_email, password }, '127.0.0.1'),
    ).rejects.toMatchObject({ code: 'INVALID_CREDENTIALS' });
    expect(sessions.create).not.toHaveBeenCalled();
  });

  it.each(['revoked', 'expired', 'inactive'])(
    'rejects a %s session even if the JWT is signed correctly',
    async (state) => {
      const session = activeSession();
      if (state === 'revoked') session.revoked_at = new Date() as never;
      if (state === 'expired') session.expires_at = new Date(0);
      if (state === 'inactive') session.user.is_active = false;
      sessions.findWithUser.mockResolvedValue(session);
      await expect(
        service.validateSession(userId, sessionId),
      ).rejects.toMatchObject({ code: 'INVALID_SESSION' });
    },
  );

  it('rechecks refresh hash after acquiring the user lock', async () => {
    sessions.findByHash
      .mockResolvedValueOnce(activeSession())
      .mockResolvedValueOnce(null);
    await expect(
      service.refresh('a'.repeat(64), '127.0.0.1'),
    ).rejects.toMatchObject({ code: 'INVALID_SESSION' });
    expect(sessions.rotate).not.toHaveBeenCalled();
  });

  it('rotates refresh tokens without extending the absolute session expiry', async () => {
    const session = activeSession();
    sessions.findByHash.mockResolvedValue(session);
    const pair = await service.refresh('a'.repeat(64), '127.0.0.1');
    expect(pair.session_expires_at).toEqual(session.expires_at);
    expect(sessions.rotate).toHaveBeenCalledWith(
      sessionId,
      tokenHash(pair.refresh_token),
      manager,
    );
  });

  it('revokes only the current session on logout', async () => {
    await service.logout(userId, sessionId);
    expect(sessions.revoke).toHaveBeenCalledWith(sessionId, userId, manager);
    expect(sessions.revokeAll).not.toHaveBeenCalled();
  });

  it('does not update a password when the current password is wrong', async () => {
    await expect(
      service.changePassword(userId, sessionId, {
        current_password: 'wrong',
        new_password: nextPassword,
        confirm_password: nextPassword,
      }),
    ).rejects.toMatchObject({ code: 'INVALID_CURRENT_PASSWORD' });
    expect(users.updatePassword).not.toHaveBeenCalled();
  });

  it('changes the hash and revokes all credentials in the same transaction', async () => {
    await service.changePassword(userId, sessionId, {
      current_password: password,
      new_password: nextPassword,
      confirm_password: nextPassword,
    });
    const [id, hash, transactionManager] = users.updatePassword.mock.calls[0];
    expect(id).toBe(userId);
    expect(transactionManager).toBe(manager);
    expect(await bcrypt.compare(nextPassword, hash)).toBe(true);
    expect(sessions.revokeAll).toHaveBeenCalledWith(userId, manager);
    expect(resets.revokeAll).toHaveBeenCalledWith(userId, manager);
  });

  it('rejects mismatched confirmation before any credential write', async () => {
    await expect(
      service.changePassword(userId, sessionId, {
        current_password: password,
        new_password: nextPassword,
        confirm_password: 'mismatch',
      }),
    ).rejects.toMatchObject({ code: 'PASSWORD_CONFIRMATION_MISMATCH' });
    expect(users.updatePassword).not.toHaveBeenCalled();
  });

  it('does not send email for an unknown account', async () => {
    users.findActiveByEmail.mockResolvedValue(null);
    await expect(
      service.forgotPassword('unknown@example.com', '127.0.0.1'),
    ).resolves.toBeUndefined();
    expect(mailer.send).not.toHaveBeenCalled();
  });

  it('emails a one-use raw token while persisting only its hash', async () => {
    resets.create.mockResolvedValue({ id: 'reset-id' });
    await service.forgotPassword(user.login_email, '127.0.0.1');
    const mail = mailer.send.mock.calls[0][0];
    const raw = /#token=([a-f0-9]{64})/.exec(mail.text)?.[1];
    expect(raw).toBeDefined();
    expect(resets.create).toHaveBeenCalledWith(
      userId,
      tokenHash(raw!),
      expect.any(Date),
      manager,
    );
    expect(mail.to).toBe(user.login_email);
    expect(mail.text).not.toContain('undefined');
  });

  it('invalidates the reset token if SMTP fails, while preserving the generic response', async () => {
    resets.create.mockResolvedValue({ id: 'reset-id' });
    mailer.send.mockResolvedValue(false);
    await expect(
      service.forgotPassword(user.login_email, '127.0.0.1'),
    ).resolves.toBeUndefined();
    expect(resets.revoke).toHaveBeenCalledWith('reset-id');
  });

  it.each(['used', 'revoked', 'expired'])(
    'rejects a %s reset token without modifying credentials',
    async (state) => {
      const token = {
        user_id: userId,
        id: 'reset-id',
        used_at: null,
        revoked_at: null,
        expires_at: new Date(Date.now() + 60000),
      };
      if (state === 'used') token.used_at = new Date() as never;
      if (state === 'revoked') token.revoked_at = new Date() as never;
      if (state === 'expired') token.expires_at = new Date(0);
      resets.findByHash.mockResolvedValue(token);
      await expect(
        service.resetPassword(
          {
            token: 'a'.repeat(64),
            new_password: nextPassword,
            confirm_password: nextPassword,
          },
          '127.0.0.1',
        ),
      ).rejects.toMatchObject({ code: 'INVALID_RESET_TOKEN' });
      expect(users.updatePassword).not.toHaveBeenCalled();
    },
  );

  it('consumes the reset token and revokes sessions in the credential transaction', async () => {
    resets.findByHash.mockResolvedValue({
      user_id: userId,
      id: 'reset-id',
      used_at: null,
      revoked_at: null,
      expires_at: new Date(Date.now() + 60000),
    });
    await service.resetPassword(
      {
        token: 'a'.repeat(64),
        new_password: nextPassword,
        confirm_password: nextPassword,
      },
      '127.0.0.1',
    );
    expect(resets.markUsed).toHaveBeenCalledWith('reset-id', manager);
    expect(sessions.revokeAll).toHaveBeenCalledWith(userId, manager);
    expect(resets.revokeAll).toHaveBeenCalledWith(userId, manager);
  });
});
