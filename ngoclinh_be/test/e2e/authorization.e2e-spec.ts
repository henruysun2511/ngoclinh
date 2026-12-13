import { INestApplication, VersioningType } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { DataSource, EntityManager } from 'typeorm';
import { randomUUID } from 'crypto';
import * as bcrypt from 'bcrypt';
import request from 'supertest';
import cookieParser from 'cookie-parser';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AuthModule } from '@/modules/auth/auth.module';
import { ProductsModule } from '@/modules/products/products.module';
import { JwtAuthGuard } from '@/modules/auth/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { UserRole } from '@/common/enums/user-role.enum';
import { User } from '@/modules/users/entities/user.entity';
import { AuthSession } from '@/modules/auth/entities/auth-session.entity';
import { Product } from '@/modules/products/entities/product.entity';
import { UserRepository } from '@/modules/users/repositories/user.repository';
import { AuthSessionRepository } from '@/modules/auth/repositories/auth-session.repository';
import { PasswordResetTokenRepository } from '@/modules/auth/repositories/password-reset-token.repository';
import { AuthRateLimitService } from '@/modules/auth/services/auth-rate-limit.service';
import { ProductRepository } from '@/modules/products/repositories/product.repository';
import { ProductQueryDto } from '@/modules/products/dto/request/product-query.dto';
import { AdminProductQueryDto } from '@/modules/products/dto/request/admin-product-query.dto';
import { UserQueryDto } from '@/modules/users/dto/request/user-query.dto';
import { UserEmailAlreadyExistsException } from '@/modules/users/exceptions/user.exception';
import { MailerService } from '@/infrastructures/mailer/mailer.service';
import { createValidationPipe } from '@/common/pipes/validation.pipe';
import { HttpExceptionFilter } from '@/common/filters/http-exception.filter';

const ids = {
  admin: '11111111-1111-4111-8111-111111111111',
  admin2: '22222222-2222-4222-8222-222222222222',
  tutorA: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  tutorB: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
};
const password = 'Initial-password-2026';
const secret = 'test-only-secret-with-at-least-32-characters';

/** Real JWT strategy, role guards, services, DTOs and modules. DB/SMTP are test doubles. */
describe('Fixed roles and tutor isolation over HTTP', () => {
  let app: INestApplication;
  let passwordHash: string;
  const users = new Map<string, User>();
  const sessions = new Map<string, AuthSession>();
  const products = new Map<string, Product>();
  let transactionGate: Promise<void>;
  const source = {
    options: { type: 'postgres' },
    entityMetadatas: [],
    getRepository: () => ({}),
    transaction: async (
      isolationOrWork: string | ((manager: EntityManager) => Promise<unknown>),
      work?: (manager: EntityManager) => Promise<unknown>,
    ) => {
      const callback =
        typeof isolationOrWork === 'function' ? isolationOrWork : work!;
      const previous = transactionGate;
      let release!: () => void;
      transactionGate = new Promise<void>((resolve) => {
        release = resolve;
      });
      await previous;
      try {
        return await callback({} as EntityManager);
      } finally {
        release();
      }
    },
  };
  const userRepo = {
    findById: async (id: string) => users.get(id) ?? null,
    findForUpdate: async (id: string) => users.get(id) ?? null,
    findByEmail: async (email: string) =>
      [...users.values()].find((user) => user.login_email === email) ?? null,
    findForLogin: async (email: string) =>
      [...users.values()].find((user) => user.login_email === email) ?? null,
    findActiveByEmail: async (email: string) =>
      [...users.values()].find(
        (user) => user.login_email === email && user.is_active,
      ) ?? null,
    lockAdministration: jest.fn(async () => undefined),
    countActiveAdmins: async () =>
      [...users.values()].filter(
        (user) => user.role === UserRole.ADMIN && user.is_active,
      ).length,
    create: (data: Partial<User>) =>
      Object.assign(
        new User(),
        {
          id: randomUUID(),
          row_version: 1,
          created_at: new Date(),
          updated_at: new Date(),
        },
        data,
      ),
    save: async (user: User) => {
      if (
        [...users.values()].some(
          (existing) => existing.login_email === user.login_email,
        )
      )
        throw new UserEmailAlreadyExistsException();
      users.set(user.id, user);
      return user;
    },
    updateAccess: async (
      id: string,
      version: number,
      changes: Partial<User>,
    ) => {
      const user = users.get(id);
      if (!user || user.row_version !== version) return null;
      Object.assign(user, changes, { row_version: version + 1 });
      return user;
    },
    findListForAdmin: jest.fn(async (query: UserQueryDto) => {
      const all = [...users.values()].filter(
        (user) =>
          (query.role === undefined || user.role === query.role) &&
          (query.is_active === undefined || user.is_active === query.is_active),
      );
      return [all.slice(query.skip, query.skip + query.page_size), all.length];
    }),
    revokeCredentials: jest.fn(async (id: string) => {
      await sessionRepo.revokeAll(id);
    }),
    updateProfile: jest.fn(
      async (id: string, version: number, changes: Partial<User>) => {
        const user = users.get(id);
        if (!user?.is_active || user.row_version !== version) return null;
        Object.assign(user, changes, { row_version: version + 1 });
        return user;
      },
    ),
  };
  const sessionRepo = {
    create: async (userId: string, hash: string, expires: Date) => {
      const session = Object.assign(new AuthSession(), {
        id: randomUUID(),
        user_id: userId,
        refresh_token_hash: hash,
        expires_at: expires,
        revoked_at: null,
      });
      sessions.set(session.id, session);
      return session;
    },
    findWithUser: async (id: string, userId: string) => {
      const session = sessions.get(id);
      return session?.user_id === userId
        ? { ...session, user: users.get(userId) }
        : null;
    },
    findByHash: async (hash: string) =>
      [...sessions.values()].find(
        (session) => session.refresh_token_hash === hash,
      ) ?? null,
    findById: async (id: string) => sessions.get(id) ?? null,
    rotate: async (id: string, hash: string) => {
      sessions.get(id)!.refresh_token_hash = hash;
    },
    revokeAll: jest.fn(async (id: string) => {
      for (const session of sessions.values())
        if (session.user_id === id) session.revoked_at = new Date();
    }),
  };
  const ownedProduct = (id: string, userId: string) => {
    const product = products.get(id);
    return product && product.user_id === userId && !product.deleted_at
      ? product
      : null;
  };
  const productRepo = {
    create: (data: Partial<Product>) =>
      Object.assign(
        new Product(),
        {
          id: randomUUID(),
          row_version: 1,
          deleted_at: null,
          created_at: new Date(),
          updated_at: new Date(),
        },
        data,
      ),
    save: async (product: Product) => {
      products.set(product.id, product);
      return product;
    },
    findById: async (id: string, userId: string) => ownedProduct(id, userId),
    findByIdForAdmin: async (id: string) => {
      const product = products.get(id);
      return product && !product.deleted_at ? product : null;
    },
    findBySku: async (sku: string, userId: string) =>
      [...products.values()].find(
        (product) =>
          product.user_id === userId &&
          product.sku === sku &&
          !product.deleted_at,
      ) ?? null,
    findList: async (userId: string, query: ProductQueryDto) => {
      const all = [...products.values()].filter(
        (product) => product.user_id === userId && !product.deleted_at,
      );
      return [all.slice(query.skip, query.skip + query.page_size), all.length];
    },
    findListForAdmin: async (query: AdminProductQueryDto) => {
      const all = [...products.values()].filter(
        (product) =>
          !product.deleted_at &&
          (query.tutor_id === undefined || product.user_id === query.tutor_id),
      );
      return [all.slice(query.skip, query.skip + query.page_size), all.length];
    },
    update: async (
      id: string,
      userId: string,
      version: number,
      changes: Partial<Product>,
    ) => {
      const product = ownedProduct(id, userId);
      if (!product || product.row_version !== version) return null;
      Object.assign(product, changes, { row_version: version + 1 });
      return product;
    },
    softDelete: async (id: string, userId: string, version: number) => {
      const product = ownedProduct(id, userId);
      if (!product || product.row_version !== version) return false;
      product.deleted_at = new Date();
      product.row_version++;
      return true;
    },
  };

  beforeAll(async () => {
    process.env.JWT_SECRET = secret;
    passwordHash = await bcrypt.hash(password, 4);
    class TestInfrastructure {}
    const module = await Test.createTestingModule({
      imports: [
        {
          module: TestInfrastructure,
          global: true,
          providers: [
            { provide: DataSource, useValue: source },
            { provide: MailerService, useValue: { send: async () => true } },
          ],
          exports: [DataSource, MailerService],
        },
        AuthModule,
        ProductsModule,
      ],
      providers: [
        { provide: APP_GUARD, useClass: JwtAuthGuard },
        { provide: APP_GUARD, useClass: RolesGuard },
      ],
    })
      .overrideProvider(UserRepository)
      .useValue(userRepo)
      .overrideProvider(AuthSessionRepository)
      .useValue(sessionRepo)
      .overrideProvider(PasswordResetTokenRepository)
      .useValue({ revokeAll: jest.fn() })
      .overrideProvider(AuthRateLimitService)
      .useValue({ enforce: async () => undefined, consume: async () => true })
      .overrideProvider(ProductRepository)
      .useValue(productRepo)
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
    users.clear();
    sessions.clear();
    products.clear();
    jest.clearAllMocks();
    transactionGate = Promise.resolve();
    for (const [name, id] of Object.entries(ids))
      users.set(
        id,
        Object.assign(new User(), {
          id,
          login_email: name.toLowerCase() + '@example.com',
          full_name: name,
          password_hash: passwordHash,
          role: name.startsWith('admin') ? UserRole.ADMIN : UserRole.TUTOR,
          is_active: true,
          row_version: 1,
          phone: null,
          contact_email: null,
          created_at: new Date(),
          updated_at: new Date(),
        }),
      );
  });
  afterAll(async () => {
    await app?.close();
  });
  const login = async (name: keyof typeof ids) => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ login_email: name.toLowerCase() + '@example.com', password })
      .expect(200);
    return response.body.data.access_token as string;
  };
  const addProduct = async (token: string, sku = 'ITEM') => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/products')
      .set('Authorization', `Bearer ${token}`)
      .send({ sku, name: 'Item', price_vnd: '15000' })
      .expect(201);
    return response.body.data.id as string;
  };

  it('returns persisted roles in profiles and enforces the admin route guard', async () => {
    const tutor = await login('tutorA');
    const admin = await login('admin');
    const me = await request(app.getHttpServer())
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${tutor}`)
      .expect(200);
    expect(me.body.data.role).toBe('tutor');
    await request(app.getHttpServer()).get('/api/v1/admin/users').expect(401);
    await request(app.getHttpServer())
      .get('/api/v1/admin/users')
      .set('Authorization', `Bearer ${tutor}`)
      .expect(403);
    const all = await request(app.getHttpServer())
      .get('/api/v1/admin/users')
      .set('Authorization', `Bearer ${admin}`)
      .expect(200);
    expect(all.body.data.total).toBe(4);
    expect(
      all.body.data.items.every(
        (user: Record<string, unknown>) => !('password_hash' in user),
      ),
    ).toBe(true);
  });

  it('serves GET me and PATCH me for both roles and updates only the authenticated account', async () => {
    for (const name of ['admin', 'tutorA'] as const) {
      const token = await login(name);
      const updated = await request(app.getHttpServer())
        .patch('/api/v1/users/me')
        .set('Authorization', `Bearer ${token}`)
        .send({ full_name: 'Updated ' + name, row_version: 1 })
        .expect(200);
      expect(updated.body.data).toMatchObject({
        id: ids[name],
        full_name: 'Updated ' + name,
        row_version: 2,
      });
      const me = await request(app.getHttpServer())
        .get('/api/v1/users/me')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);
      expect(me.body.data.id).toBe(ids[name]);
      await request(app.getHttpServer())
        .patch('/api/v1/me/profile')
        .set('Authorization', `Bearer ${token}`)
        .send({ full_name: 'Old route', row_version: 2 })
        .expect(404);
    }
    expect(users.get(ids.tutorB)!.full_name).toBe('tutorB');
  });

  it('ignores an admin role claim in a signed JWT when the database account is a tutor', async () => {
    const token = await login('tutorA');
    const payload = new JwtService().decode(token);
    const forged = new JwtService({ secret }).sign(
      { sub: payload.sub, sid: payload.sid, role: 'admin' },
      { issuer: 'ngoclinh', audience: 'ngoclinh-api', expiresIn: 60 },
    );
    await request(app.getHttpServer())
      .get('/api/v1/admin/users')
      .set('Authorization', `Bearer ${forged}`)
      .expect(403);
  });

  it('rejects an invalid persisted role rather than silently falling back to tutor', async () => {
    const token = await login('tutorA');
    users.get(ids.tutorA)!.role = 'owner' as UserRole;
    await request(app.getHttpServer())
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(401);
  });

  it('isolates tutor lists, totals, reads, updates and deletes', async () => {
    const a = await login('tutorA');
    const b = await login('tutorB');
    const productA = await addProduct(a);
    await addProduct(b);
    const list = await request(app.getHttpServer())
      .get('/api/v1/products')
      .set('Authorization', `Bearer ${a}`)
      .expect(200);
    expect(list.body.data.total).toBe(1);
    expect(list.body.data.items[0].id).toBe(productA);
    const url = `/api/v1/products/${productA}`;
    await request(app.getHttpServer())
      .get(url)
      .set('Authorization', `Bearer ${b}`)
      .expect(404);
    await request(app.getHttpServer())
      .patch(url)
      .set('Authorization', `Bearer ${b}`)
      .send({ name: 'Foreign', row_version: 1 })
      .expect(404);
    await request(app.getHttpServer())
      .delete(url)
      .set('Authorization', `Bearer ${b}`)
      .query({ row_version: 1 })
      .expect(404);
    await request(app.getHttpServer())
      .get('/api/v1/products')
      .set('Authorization', `Bearer ${a}`)
      .query({ tutor_id: ids.tutorB })
      .expect(400);
  });

  it('uses explicit admin product endpoints to access and filter all tutor data', async () => {
    const admin = await login('admin');
    const a = await login('tutorA');
    const b = await login('tutorB');
    const productA = await addProduct(a);
    const productB = await addProduct(b);
    await request(app.getHttpServer())
      .get('/api/v1/products')
      .set('Authorization', `Bearer ${admin}`)
      .expect(403);
    await request(app.getHttpServer())
      .get('/api/v1/admin/products')
      .set('Authorization', `Bearer ${a}`)
      .expect(403);
    const all = await request(app.getHttpServer())
      .get('/api/v1/admin/products')
      .set('Authorization', `Bearer ${admin}`)
      .expect(200);
    expect(all.body.data.total).toBe(2);
    const filtered = await request(app.getHttpServer())
      .get('/api/v1/admin/products')
      .set('Authorization', `Bearer ${admin}`)
      .query({ tutor_id: ids.tutorB })
      .expect(200);
    expect(filtered.body.data.total).toBe(1);
    expect(filtered.body.data.items[0]).toMatchObject({
      id: productB,
      tutor_id: ids.tutorB,
    });
    const updated = await request(app.getHttpServer())
      .patch(`/api/v1/admin/products/${productA}`)
      .set('Authorization', `Bearer ${admin}`)
      .send({ name: 'Admin edited', row_version: 1 })
      .expect(200);
    expect(updated.body.data).toMatchObject({
      tutor_id: ids.tutorA,
      row_version: 2,
    });
    await request(app.getHttpServer())
      .delete(`/api/v1/admin/products/${productA}`)
      .set('Authorization', `Bearer ${admin}`)
      .query({ row_version: 2 })
      .expect(204);
  });

  it('allows admins to create products only for active tutor accounts', async () => {
    const admin = await login('admin');
    const body = { sku: 'ADMIN-CREATED', name: 'Item', price_vnd: '0' };
    const response = await request(app.getHttpServer())
      .post(`/api/v1/admin/tutors/${ids.tutorA}/products`)
      .set('Authorization', `Bearer ${admin}`)
      .send(body)
      .expect(201);
    expect(response.body.data.tutor_id).toBe(ids.tutorA);
    await request(app.getHttpServer())
      .post(`/api/v1/admin/tutors/${ids.admin}/products`)
      .set('Authorization', `Bearer ${admin}`)
      .send(body)
      .expect(422);
    users.get(ids.tutorB)!.is_active = false;
    await request(app.getHttpServer())
      .post(`/api/v1/admin/tutors/${ids.tutorB}/products`)
      .set('Authorization', `Bearer ${admin}`)
      .send(body)
      .expect(422);
  });

  it('prevents self-escalation or ownership injection through public profile/product DTOs', async () => {
    const tutor = await login('tutorA');
    await request(app.getHttpServer())
      .patch('/api/v1/users/me')
      .set('Authorization', `Bearer ${tutor}`)
      .send({ role: 'admin', row_version: 1 })
      .expect(400);
    await request(app.getHttpServer())
      .post('/api/v1/products')
      .set('Authorization', `Bearer ${tutor}`)
      .send({ sku: 'ITEM', name: 'Item', price_vnd: '0', user_id: ids.tutorB })
      .expect(400);
  });

  it('provisions an account with a safe response and rejects duplicate/invalid account data', async () => {
    const admin = await login('admin');
    const body = {
      login_email: ' New@Example.com ',
      full_name: 'New Tutor',
      password,
      confirm_password: password,
    };
    const response = await request(app.getHttpServer())
      .post('/api/v1/admin/users')
      .set('Authorization', `Bearer ${admin}`)
      .send(body)
      .expect(201);
    expect(response.body.data).toMatchObject({
      login_email: 'new@example.com',
      role: 'tutor',
      is_active: true,
    });
    expect(response.body.data).not.toHaveProperty('password_hash');
    await request(app.getHttpServer())
      .post('/api/v1/admin/users')
      .set('Authorization', `Bearer ${admin}`)
      .send(body)
      .expect(409);
    await request(app.getHttpServer())
      .post('/api/v1/admin/users')
      .set('Authorization', `Bearer ${admin}`)
      .send({ ...body, role: 'owner' })
      .expect(400);
  });

  it('revokes existing access and refresh tokens when the role changes', async () => {
    const admin = await login('admin');
    const signedIn = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ login_email: 'tutora@example.com', password })
      .expect(200);
    const tutorToken = signedIn.body.data.access_token;
    const cookies = signedIn.headers['set-cookie'];
    const changed = await request(app.getHttpServer())
      .patch(`/api/v1/admin/users/${ids.tutorA}/role`)
      .set('Authorization', `Bearer ${admin}`)
      .send({ role: 'admin', row_version: 1 })
      .expect(200);
    expect(changed.body.data.role).toBe('admin');
    await request(app.getHttpServer())
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${tutorToken}`)
      .expect(401);
    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Cookie', cookies)
      .expect(401);
    const newToken = await login('tutorA');
    await request(app.getHttpServer())
      .get('/api/v1/admin/users')
      .set('Authorization', `Bearer ${newToken}`)
      .expect(200);
  });

  it('locks accounts immediately and parses false in administrative filters', async () => {
    const admin = await login('admin');
    const tutor = await login('tutorA');
    await request(app.getHttpServer())
      .patch(`/api/v1/admin/users/${ids.tutorA}/status`)
      .set('Authorization', `Bearer ${admin}`)
      .send({ is_active: false, row_version: 1 })
      .expect(200);
    await request(app.getHttpServer())
      .get('/api/v1/users/me')
      .set('Authorization', `Bearer ${tutor}`)
      .expect(401);
    await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ login_email: 'tutora@example.com', password })
      .expect(401);
    const list = await request(app.getHttpServer())
      .get('/api/v1/admin/users')
      .set('Authorization', `Bearer ${admin}`)
      .query({ role: 'tutor', is_active: 'false' })
      .expect(200);
    expect(list.body.data.total).toBe(1);
    expect(list.body.data.items[0].id).toBe(ids.tutorA);
    await request(app.getHttpServer())
      .patch(`/api/v1/admin/users/${ids.tutorA}/status`)
      .set('Authorization', `Bearer ${admin}`)
      .send({ is_active: true, row_version: 1 })
      .expect(409);
  });

  it('refuses to disable or demote the last active admin', async () => {
    const admin = await login('admin');
    await request(app.getHttpServer())
      .patch(`/api/v1/admin/users/${ids.admin2}/status`)
      .set('Authorization', `Bearer ${admin}`)
      .send({ is_active: false, row_version: 1 })
      .expect(200);
    const blocked = await request(app.getHttpServer())
      .patch(`/api/v1/admin/users/${ids.admin}/role`)
      .set('Authorization', `Bearer ${admin}`)
      .send({ role: 'tutor', row_version: 1 })
      .expect(409);
    expect(blocked.body.code).toBe('LAST_ACTIVE_ADMIN');
    await request(app.getHttpServer())
      .patch(`/api/v1/admin/users/${ids.admin}/status`)
      .set('Authorization', `Bearer ${admin}`)
      .send({ is_active: false, row_version: 1 })
      .expect(409);
  });

  it('keeps one admin when two administrator self-demotions compete', async () => {
    const a = await login('admin');
    const b = await login('admin2');
    const results = await Promise.all([
      request(app.getHttpServer())
        .patch(`/api/v1/admin/users/${ids.admin}/role`)
        .set('Authorization', `Bearer ${a}`)
        .send({ role: 'tutor', row_version: 1 }),
      request(app.getHttpServer())
        .patch(`/api/v1/admin/users/${ids.admin2}/role`)
        .set('Authorization', `Bearer ${b}`)
        .send({ role: 'tutor', row_version: 1 }),
    ]);
    expect(results.map((result) => result.status).sort()).toEqual([200, 409]);
    expect(
      [...users.values()].filter(
        (user) => user.role === UserRole.ADMIN && user.is_active,
      ),
    ).toHaveLength(1);
  });

  it('publishes explicit admin routes, role enums and role requirements in Swagger', () => {
    const doc = SwaggerModule.createDocument(
      app,
      new DocumentBuilder().addBearerAuth(undefined, 'access-token').build(),
    );
    expect(doc.paths).toHaveProperty('/api/v1/admin/users/{id}/role');
    expect(doc.paths['/api/v1/admin/users'].get).toHaveProperty('x-roles', [
      'admin',
    ]);
    expect(doc.paths['/api/v1/products'].get).toHaveProperty('x-roles', [
      'tutor',
    ]);
    expect(doc.paths).toHaveProperty('/api/v1/admin/tutors/{tutorId}/products');
    expect(doc.paths['/api/v1/users/me'].get).toHaveProperty('x-roles', [
      'admin',
      'tutor',
    ]);
    expect(doc.paths['/api/v1/users/me'].patch).toHaveProperty('x-roles', [
      'admin',
      'tutor',
    ]);
    expect(doc.components?.schemas?.ProfileDto).toHaveProperty(
      'properties.role.enum',
      ['admin', 'tutor'],
    );
  });
});
