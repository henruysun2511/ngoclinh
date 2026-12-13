import { RolesGuard } from '@/common/guards/roles.guard';
import { UserRole } from '@/common/enums/user-role.enum';
import { INestApplication, VersioningType } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { APP_GUARD } from '@nestjs/core';
import { DataSource, EntityManager } from 'typeorm';
import { randomUUID } from 'crypto';
import * as bcrypt from 'bcrypt';
import cookieParser from 'cookie-parser';
import request from 'supertest';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AuthModule } from '@/modules/auth/auth.module';
import { JwtAuthGuard } from '@/modules/auth/guards/jwt-auth.guard';
import { UserRepository } from '@/modules/users/repositories/user.repository';
import { AuthSessionRepository } from '@/modules/auth/repositories/auth-session.repository';
import { PasswordResetTokenRepository } from '@/modules/auth/repositories/password-reset-token.repository';
import { AuthRateLimitService } from '@/modules/auth/services/auth-rate-limit.service';
import { MailerService } from '@/infrastructures/mailer/mailer.service';
import { AuthSession } from '@/modules/auth/entities/auth-session.entity';
import { User } from '@/modules/users/entities/user.entity';
import { createValidationPipe } from '@/common/pipes/validation.pipe';
import { HttpExceptionFilter } from '@/common/filters/http-exception.filter';

/** Actual Nest module and HTTP pipeline, with persistence and SMTP replaced. */
describe('Authentication HTTP wiring without database access', () => {
  let app: INestApplication;
  let user: User;
  let hash: string;
  const password = 'Example-password-2026';
  const sessions = new Map<string, AuthSession>();
  const mailer = { send: jest.fn().mockResolvedValue(true) };
  const resets = { revokeAll: jest.fn(), create: jest.fn(), revoke: jest.fn() };
  const dataSource = {
    options: { type: 'postgres' },
    entityMetadatas: [],
    getRepository: () => ({}),
    transaction: async (callback: (em: EntityManager) => unknown) =>
      callback({} as EntityManager),
  };
  const users = {
    findForLogin: async (email: string) =>
      email === user.login_email ? user : null,
    findForUpdate: async () => user,
    findById: async () => user,
    findActiveByEmail: async (email: string) =>
      email === user.login_email ? user : null,
    updateProfile: jest.fn(),
  };
  const sessionRepo = {
    create: async (userId: string, tokenHash: string, expiresAt: Date) => {
      const session = Object.assign(new AuthSession(), {
        id: randomUUID(),
        user_id: userId,
        refresh_token_hash: tokenHash,
        expires_at: expiresAt,
        revoked_at: null,
        user,
      });
      sessions.set(session.id, session);
      return session;
    },
    findWithUser: async (id: string, userId: string) => {
      const session = sessions.get(id);
      return session?.user_id === userId ? session : null;
    },
    revoke: async (id: string) => {
      sessions.get(id)!.revoked_at = new Date();
    },
  };
  beforeAll(async () => {
    process.env.JWT_SECRET = 'test-only-secret-at-least-32-characters';
    hash = await bcrypt.hash(password, 4);
    class TestInfrastructure {}
    const module = await Test.createTestingModule({
      imports: [
        {
          module: TestInfrastructure,
          global: true,
          providers: [
            { provide: DataSource, useValue: dataSource },
            { provide: MailerService, useValue: mailer },
          ],
          exports: [DataSource, MailerService],
        },
        AuthModule,
      ],
      providers: [
        { provide: APP_GUARD, useClass: JwtAuthGuard },
        { provide: APP_GUARD, useClass: RolesGuard },
      ],
    })
      .overrideProvider(UserRepository)
      .useValue(users)
      .overrideProvider(AuthSessionRepository)
      .useValue(sessionRepo)
      .overrideProvider(PasswordResetTokenRepository)
      .useValue(resets)
      .overrideProvider(AuthRateLimitService)
      .useValue({ enforce: async () => undefined, consume: async () => true })
      .compile();
    app = module.createNestApplication();
    app.setGlobalPrefix('api');
    app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
    app.use(cookieParser());
    app.useGlobalPipes(createValidationPipe());
    app.useGlobalFilters(new HttpExceptionFilter());
    await app.init();
  });
  beforeEach(() => {
    sessions.clear();
    user = Object.assign(new User(), {
      id: randomUUID(),
      login_email: 'teacher@example.com',
      password_hash: hash,
      full_name: 'Ngọc Linh',
      is_active: true,
      role: UserRole.TUTOR,
      row_version: 1,
      phone: null,
      contact_email: null,
    });
    jest.clearAllMocks();
    resets.create.mockResolvedValue({ id: 'reset-id' });
  });
  afterAll(async () => {
    await app?.close();
  });
  const login = () =>
    request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ login_email: ' Teacher@Example.com ', password });

  it('protects both profile endpoints', async () => {
    await request(app.getHttpServer()).get('/api/v1/users/me').expect(401);
    await request(app.getHttpServer())
      .patch('/api/v1/users/me')
      .send({ full_name: 'Other', row_version: 1 })
      .expect(401);
  });
  it('returns a safe envelope and an HttpOnly cookie', async () => {
    const response = await login().expect(200);
    expect(response.body).toMatchObject({
      success: true,
      statusCode: 200,
      data: { token_type: 'Bearer' },
    });
    expect(response.body.data).not.toHaveProperty('refresh_token');
    expect(response.body.data.user).not.toHaveProperty('password_hash');
    expect(response.headers['set-cookie'][0]).toContain('Path=/api/v1/auth;');
    expect(response.headers['set-cookie'][0]).toContain(
      'HttpOnly; SameSite=Lax',
    );
    await request(app.getHttpServer())
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${response.body.data.access_token}`)
      .expect(200);
  });
  it('rejects the old access token immediately after logout', async () => {
    const signedIn = await login();
    const bearer = `Bearer ${signedIn.body.data.access_token}`;
    const response = await request(app.getHttpServer())
      .post('/api/v1/auth/logout')
      .set('Authorization', bearer)
      .expect(204);
    expect(response.text).toBe('');
    expect(response.headers['set-cookie'][0]).toContain(
      'Expires=Thu, 01 Jan 1970',
    );
    await request(app.getHttpServer())
      .get('/api/v1/users/me')
      .set('Authorization', bearer)
      .expect(401);
  });
  it('rejects untrusted browser origins', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Origin', 'https://untrusted.example')
      .expect(403);
    expect(response.body.code).toBe('INVALID_ORIGIN');
  });
  it('rejects changing authentication fields through profile', async () => {
    const signedIn = await login();
    const response = await request(app.getHttpServer())
      .patch('/api/v1/users/me')
      .set('Authorization', `Bearer ${signedIn.body.data.access_token}`)
      .send({ login_email: 'other@example.com', row_version: 1 })
      .expect(400);
    expect(response.body.code).toBe('VALIDATION_ERROR');
    expect(users.updateProfile).not.toHaveBeenCalled();
  });
  it('returns identical forgot-password data for known and unknown emails', async () => {
    const known = await request(app.getHttpServer())
      .post('/api/v1/auth/password/forgot')
      .send({ login_email: user.login_email })
      .expect(202);
    const unknown = await request(app.getHttpServer())
      .post('/api/v1/auth/password/forgot')
      .send({ login_email: 'unknown@example.com' })
      .expect(202);
    expect(known.body.data).toEqual(unknown.body.data);
    expect(mailer.send).toHaveBeenCalledTimes(1);
  });
  it('resolves Swagger models for auth, profile and user administration', () => {
    const doc = SwaggerModule.createDocument(
      app,
      new DocumentBuilder().build(),
    );
    expect(Object.keys(doc.paths)).toHaveLength(11);
    expect(doc.paths['/api/v1/users/me'].get).toBeDefined();
    expect(doc.paths).not.toHaveProperty('/api/v1/auth/me');
    expect(
      doc.paths['/api/v1/auth/login'].post?.responses['200'],
    ).toHaveProperty('content');
    expect(
      doc.paths['/api/v1/auth/password/reset'].post?.responses,
    ).toHaveProperty('204');
    expect(doc.components?.schemas).toHaveProperty('AuthResponseDto');
    expect(doc.components?.schemas).toHaveProperty('ProfileDto');
  });
});
