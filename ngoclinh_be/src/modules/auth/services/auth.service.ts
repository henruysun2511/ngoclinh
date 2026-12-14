import { Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { DataSource, EntityManager } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { randomInt } from 'crypto';
import { isUUID } from 'class-validator';
import { AuthUser } from '../../../common/decorators/current-user.decorator';
import { UserRole } from '../../../common/enums/user-role.enum';
import { AppConfig } from '../../../config/app.config';
import { MailerService } from '../../../infrastructures/mailer/mailer.service';
import { User } from '../../users/entities/user.entity';
import { UserRepository } from '../../users/repositories/user.repository';
import { UserMapper } from '../../users/mapper/user.mapper';
import { AuthSession } from '../entities/auth-session.entity';
import { LoginDto } from '../dto/request/login.dto';
import { NewPasswordDto } from '../dto/request/new-password.dto';
import { ChangePasswordDto } from '../dto/request/change-password.dto';
import { ResetPasswordDto } from '../dto/request/reset-password.dto';
import { AuthResponseDto } from '../dto/response/auth-response.dto';
import { randomToken, tokenHash } from '../../../common/utils/token.util';
import {
  AUTH_RATE_LIMIT,
  JWT_AUDIENCE,
  JWT_ISSUER,
  PASSWORD_HASH_ROUNDS,
} from '../constants/auth.constant';
import {
  AccountLockedException,
  InvalidCredentialsException,
  InvalidCurrentPasswordException,
  InvalidResetTokenException,
  InvalidSessionException,
  PasswordConfirmationException,
} from '../exceptions/auth.exception';
import { AuthSessionRepository } from '../repositories/auth-session.repository';
import { PasswordResetTokenRepository } from '../repositories/password-reset-token.repository';
import { AuthRateLimitService } from './auth-rate-limit.service';
import {
  AuditAction,
  AuditModuleName,
} from '../../audit/constants/audit.constant';
import { AuditService } from '../../audit/services/audit.service';
import { passwordResetMail } from '../templates/password-reset.template';

/** Kết quả nội bộ; refresh token chỉ dùng để đặt cookie HttpOnly. */
export interface TokenPair extends AuthResponseDto {
  refresh_token: string;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly dummyHash = bcrypt.hash(
    'dummy-password-for-timing',
    PASSWORD_HASH_ROUNDS,
  );

  constructor(
    private readonly dataSource: DataSource,
    private readonly users: UserRepository,
    private readonly sessions: AuthSessionRepository,
    private readonly resetTokens: PasswordResetTokenRepository,
    private readonly userMapper: UserMapper,
    private readonly jwt: JwtService,
    private readonly mailer: MailerService,
    private readonly limits: AuthRateLimitService,
    private readonly auditService: AuditService,
  ) {}

  private async lockedUser(id: string, manager: EntityManager): Promise<User> {
    const user = await this.users.findForUpdate(id, manager);
    if (!user?.is_active) throw new InvalidSessionException();
    return user;
  }

  private isSessionActive(session: AuthSession | null): session is AuthSession {
    return (
      !!session &&
      !session.revoked_at &&
      session.expires_at.getTime() > Date.now()
    );
  }

  private createTokenPair(
    user: User,
    session: AuthSession,
    rawRefresh: string,
  ): TokenPair {
    const expiresIn = Math.max(
      1,
      Math.min(
        Math.floor(AppConfig.JWT_ACCESS_EXPIRES_MS / 1000),
        Math.floor((session.expires_at.getTime() - Date.now()) / 1000),
      ),
    );
    return {
      access_token: this.jwt.sign(
        { sub: user.id, sid: session.id },
        { expiresIn, issuer: JWT_ISSUER, audience: JWT_AUDIENCE },
      ),
      expires_in: expiresIn,
      token_type: 'Bearer',
      user: this.userMapper.toProfile(user),
      refresh_token: rawRefresh,
      session_expires_at: session.expires_at,
    };
  }

  async validateSession(
    subject: unknown,
    sessionId: unknown,
  ): Promise<AuthUser> {
    if (
      typeof subject !== 'string' ||
      !isUUID(subject) ||
      typeof sessionId !== 'string' ||
      !isUUID(sessionId)
    ) {
      throw new InvalidSessionException();
    }
    const session = await this.sessions.findWithUser(sessionId, subject);
    if (!session) throw new InvalidSessionException();
    if (!session.user?.is_active) throw new AccountLockedException();
    if (
      !this.isSessionActive(session) ||
      !Object.values(UserRole).includes(session.user.role)
    )
      throw new InvalidSessionException();
    return {
      id: session.user_id,
      session_id: session.id,
      login_email: session.user.login_email,
      role: session.user.role,
    };
  }

  async login(dto: LoginDto, ip: string): Promise<TokenPair> {
    await this.limits.enforce(AUTH_RATE_LIMIT.LOGIN_IP, ip);
    await this.limits.enforce(AUTH_RATE_LIMIT.LOGIN_EMAIL, dto.login_email);
    const candidate = await this.users.findForLogin(dto.login_email);
    const valid = await bcrypt.compare(
      dto.password,
      candidate?.password_hash || (await this.dummyHash),
    );
    if (
      !candidate ||
      !valid ||
      !Object.values(UserRole).includes(candidate.role)
    )
      throw new InvalidCredentialsException();
    if (!candidate.is_active) throw new AccountLockedException();

    return this.dataSource.transaction(async (manager) => {
      const user = await this.lockedUser(candidate.id, manager);
      if (user.password_hash !== candidate.password_hash)
        throw new InvalidCredentialsException();
      const raw = randomToken();
      const session = await this.sessions.create(
        user.id,
        tokenHash(raw),
        new Date(Date.now() + AppConfig.JWT_REFRESH_EXPIRES_MS),
        manager,
      );
      await this.auditService.record(
        {
          actor_id: user.id,
          actor_name: user.full_name,
          actor_role: user.role,
          module: AuditModuleName.AUTH,
          action: AuditAction.LOGIN,
          entity_type: 'user',
          entity_id: user.id,
          summary: `Đăng nhập hệ thống (${user.username ?? user.contact_email ?? user.id})`,
          metadata: { ip },
        },
        manager,
      );
      return this.createTokenPair(user, session, raw);
    });
  }

  async refresh(raw: string | undefined, ip: string): Promise<TokenPair> {
    await this.limits.enforce(AUTH_RATE_LIMIT.REFRESH_IP, ip);
    if (typeof raw !== 'string' || !/^[a-f0-9]{64}$/.test(raw))
      throw new InvalidSessionException();
    const hash = tokenHash(raw);
    const candidate = await this.sessions.findByHash(hash);
    if (!candidate) throw new InvalidSessionException();

    return this.dataSource.transaction(async (manager) => {
      const user = await this.lockedUser(candidate.user_id, manager);
      const session = await this.sessions.findByHash(hash, manager);
      if (!this.isSessionActive(session)) throw new InvalidSessionException();
      const next = randomToken();
      await this.sessions.rotate(session.id, tokenHash(next), manager);
      return this.createTokenPair(user, session, next);
    });
  }

  async logout(userId: string, sessionId: string): Promise<void> {
    await this.dataSource.transaction(async (manager) => {
      await this.lockedUser(userId, manager);
      await this.sessions.revoke(sessionId, userId, manager);
    });
  }

  private checkPasswordConfirmation(dto: NewPasswordDto): void {
    if (dto.new_password !== dto.confirm_password)
      throw new PasswordConfirmationException();
  }

  private async revokeCredentials(
    userId: string,
    manager: EntityManager,
  ): Promise<void> {
    await this.sessions.revokeAll(userId, manager);
    await this.resetTokens.revokeAll(userId, manager);
  }

  async changePassword(
    userId: string,
    sessionId: string,
    dto: ChangePasswordDto,
  ): Promise<void> {
    await this.limits.enforce(AUTH_RATE_LIMIT.CHANGE_USER, userId);
    this.checkPasswordConfirmation(dto);
    const nextHash = await bcrypt.hash(dto.new_password, PASSWORD_HASH_ROUNDS);
    await this.dataSource.transaction(async (manager) => {
      const user = await this.lockedUser(userId, manager);
      const session = await this.sessions.findById(sessionId, userId, manager);
      if (!this.isSessionActive(session)) throw new InvalidSessionException();
      if (!(await bcrypt.compare(dto.current_password, user.password_hash)))
        throw new InvalidCurrentPasswordException();
      await this.users.updatePassword(userId, nextHash, manager);
      await this.revokeCredentials(userId, manager);
    });
  }

  async forgotPassword(email: string, ip: string): Promise<void> {
    await this.limits.enforce(AUTH_RATE_LIMIT.FORGOT_IP, ip);
    if (!(await this.limits.consume(AUTH_RATE_LIMIT.FORGOT_EMAIL, email)))
      return;
    const user = await this.users.findActiveByEmail(email);
    if (!user) return;
    const otp = randomInt(100000, 1000000).toString();
    const token = await this.dataSource.transaction(async (manager) => {
      const current = await this.users.findForUpdate(user.id, manager);
      if (!current?.is_active) return null;
      await this.resetTokens.revokeAll(user.id, manager);
      return this.resetTokens.create(
        user.id,
        tokenHash(`${user.login_email}:${otp}`),
        new Date(Date.now() + AppConfig.AUTH_RESET_EXPIRES_MS),
        manager,
      );
    });
    if (!token) return;

    let sent = false;
    try {
      sent = await this.mailer.send(
        passwordResetMail(
          user.login_email,
          otp,
          Math.ceil(AppConfig.AUTH_RESET_EXPIRES_MS / 60000),
        ),
      );
    } catch {
      this.logger.error('Không gửi được email khôi phục mật khẩu');
    }
    if (!sent) {
      await this.resetTokens.revoke(token.id);
      this.logger.error('Email khôi phục chưa được gửi; mã OTP đã bị vô hiệu');
    }
  }

  async resetPassword(dto: ResetPasswordDto, ip: string): Promise<void> {
    await this.limits.enforce(AUTH_RATE_LIMIT.RESET_IP, ip);
    this.checkPasswordConfirmation(dto);
    const hash = tokenHash(`${dto.login_email}:${dto.otp}`);
    const candidate = await this.resetTokens.findByHash(hash);
    if (!candidate) throw new InvalidResetTokenException();
    const nextHash = await bcrypt.hash(dto.new_password, PASSWORD_HASH_ROUNDS);
    await this.dataSource.transaction(async (manager) => {
      const user = await this.users.findForUpdate(candidate.user_id, manager);
      const token = await this.resetTokens.findByHash(hash, manager);
      if (
        !user?.is_active ||
        !token ||
        token.used_at ||
        token.revoked_at ||
        token.expires_at.getTime() <= Date.now()
      ) {
        throw new InvalidResetTokenException();
      }
      await this.users.updatePassword(token.user_id, nextHash, manager);
      await this.resetTokens.markUsed(token.id, manager);
      await this.revokeCredentials(token.user_id, manager);
    });
  }
}
