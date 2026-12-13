import { RolesGuard } from '@/common/guards/roles.guard';
import { UserRole } from '@/common/enums/user-role.enum';
import {
  CanActivate,
  ExecutionContext,
  INestApplication,
  UnauthorizedException,
  VersioningType,
} from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { DataSource } from 'typeorm';
import { randomUUID } from 'crypto';
import request from 'supertest';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ProductsModule } from '@/modules/products/products.module';
import { ProductRepository } from '@/modules/products/repositories/product.repository';
import { Product } from '@/modules/products/entities/product.entity';
import { ProductQueryDto } from '@/modules/products/dto/request/product-query.dto';
import { ProductSkuAlreadyExistsException } from '@/modules/products/exceptions/product.exception';
import { createValidationPipe } from '@/common/pipes/validation.pipe';
import { HttpExceptionFilter } from '@/common/filters/http-exception.filter';

const ownerA = '7ae9239b-a6fa-4a29-b4df-65598afac44a';
const ownerB = 'af53fb92-f43b-4c97-bfad-bd1a448cf966';

// Authentication is covered by auth.e2e-spec; this guard supplies two deterministic test sessions.
class TestSessionGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const userId =
      req.headers.authorization === 'Bearer account-a'
        ? ownerA
        : req.headers.authorization === 'Bearer account-b'
          ? ownerB
          : null;
    if (!userId) throw new UnauthorizedException();
    req.user = { id: userId, role: UserRole.TUTOR };
    return true;
  }
}

describe('Product CRUD HTTP contract (mock persistence, no database)', () => {
  let app: INestApplication;
  const rows = new Map<string, Product>();
  const owned = (id: string, owner: string) => {
    const row = rows.get(id);
    return row && row.user_id === owner && !row.deleted_at ? row : null;
  };
  const repo = {
    create: (data: Partial<Product>) =>
      Object.assign(
        new Product(),
        {
          id: randomUUID(),
          row_version: 1,
          created_at: new Date(),
          updated_at: new Date(),
          deleted_at: null,
        },
        data,
      ),
    save: async (row: Product) => {
      if (
        [...rows.values()].some(
          (other) =>
            other.user_id === row.user_id &&
            other.sku === row.sku &&
            !other.deleted_at,
        )
      )
        throw new ProductSkuAlreadyExistsException();
      rows.set(row.id, row);
      return row;
    },
    findById: jest.fn(async (id: string, owner: string) => owned(id, owner)),
    findBySku: async (sku: string, owner: string) =>
      [...rows.values()].find(
        (row) => row.sku === sku && row.user_id === owner && !row.deleted_at,
      ) ?? null,
    findList: jest.fn(async (owner: string, query: ProductQueryDto) => {
      const all = [...rows.values()].filter(
        (row) => row.user_id === owner && !row.deleted_at,
      );
      return [all.slice(query.skip, query.skip + query.page_size), all.length];
    }),
    update: async (
      id: string,
      owner: string,
      version: number,
      changes: Partial<Product>,
    ) => {
      const row = owned(id, owner);
      if (!row || row.row_version !== version) return null;
      Object.assign(row, changes, {
        row_version: version + 1,
        updated_at: new Date(),
      });
      return row;
    },
    softDelete: async (id: string, owner: string, version: number) => {
      const row = owned(id, owner);
      if (!row || row.row_version !== version) return false;
      row.deleted_at = new Date();
      row.row_version++;
      return true;
    },
  };

  beforeAll(async () => {
    class TestPersistence {}
    const module = await Test.createTestingModule({
      imports: [
        {
          module: TestPersistence,
          global: true,
          providers: [
            {
              provide: DataSource,
              useValue: {
                options: { type: 'postgres' },
                entityMetadatas: [],
                getRepository: () => ({}),
              },
            },
          ],
          exports: [DataSource],
        },
        ProductsModule,
      ],
      providers: [
        { provide: APP_GUARD, useClass: TestSessionGuard },
        { provide: APP_GUARD, useClass: RolesGuard },
      ],
    })
      .overrideProvider(ProductRepository)
      .useValue(repo)
      .compile();
    app = module.createNestApplication();
    app.setGlobalPrefix('api');
    app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
    app.useGlobalPipes(createValidationPipe());
    app.useGlobalFilters(new HttpExceptionFilter());
    await app.init();
  });
  beforeEach(() => {
    rows.clear();
    jest.clearAllMocks();
  });
  afterAll(async () => {
    await app?.close();
  });
  const create = (sku = 'PEN-001', account = 'account-a') =>
    request(app.getHttpServer())
      .post('/api/v1/products')
      .set('Authorization', `Bearer ${account}`)
      .send({ sku, name: 'Bút bi', price_vnd: '15000', stock: 10 });

  it('requires authentication', async () => {
    await request(app.getHttpServer()).get('/api/v1/products').expect(401);
    await request(app.getHttpServer())
      .post('/api/v1/products')
      .send({ sku: 'PEN-001', name: 'Bút', price_vnd: '0' })
      .expect(401);
  });

  it('creates, reads, updates and soft-deletes a product', async () => {
    const created = await create(' pen-001 ').expect(201);
    expect(created.body.statusCode).toBe(201);
    expect(created.body.data).toMatchObject({
      sku: 'PEN-001',
      price_vnd: '15000',
      row_version: 1,
      stock: 10,
      status: 'draft',
    });
    expect(created.body.data).not.toHaveProperty('user_id');
    const url = `/api/v1/products/${created.body.data.id}`;
    await request(app.getHttpServer())
      .get(url)
      .set('Authorization', 'Bearer account-a')
      .expect(200);
    const updated = await request(app.getHttpServer())
      .patch(url)
      .set('Authorization', 'Bearer account-a')
      .send({ is_featured: false, stock: 0, description: null, row_version: 1 })
      .expect(200);
    expect(updated.body.data).toMatchObject({
      stock: 0,
      is_featured: false,
      row_version: 2,
      price_vnd: '15000',
      sku: 'PEN-001',
    });
    await request(app.getHttpServer())
      .delete(url)
      .query({ row_version: 2 })
      .set('Authorization', 'Bearer account-a')
      .expect(204);
    expect(rows.get(created.body.data.id)?.deleted_at).toBeInstanceOf(Date);
    await request(app.getHttpServer())
      .get(url)
      .set('Authorization', 'Bearer account-a')
      .expect(404);
    const list = await request(app.getHttpServer())
      .get('/api/v1/products')
      .set('Authorization', 'Bearer account-a')
      .expect(200);
    expect(list.body.data).toMatchObject({
      items: [],
      total: 0,
      total_pages: 0,
    });
    await create('PEN-001').expect(201);
  });

  it('scopes reads, writes and uniqueness to the authenticated owner', async () => {
    const created = await create().expect(201);
    const url = `/api/v1/products/${created.body.data.id}`;
    await request(app.getHttpServer())
      .get(url)
      .set('Authorization', 'Bearer account-b')
      .expect(404);
    await request(app.getHttpServer())
      .patch(url)
      .set('Authorization', 'Bearer account-b')
      .send({ name: 'Foreign', row_version: 1 })
      .expect(404);
    await request(app.getHttpServer())
      .delete(url)
      .set('Authorization', 'Bearer account-b')
      .query({ row_version: 1 })
      .expect(404);
    const list = await request(app.getHttpServer())
      .get('/api/v1/products')
      .set('Authorization', 'Bearer account-b')
      .expect(200);
    expect(list.body.data.total).toBe(0);
    await create('PEN-001', 'account-b').expect(201);
    const conflict = await create().expect(409);
    expect(conflict.body.code).toBe('PRODUCT_SKU_ALREADY_EXISTS');
  });

  it('parses combined filters, pagination and sort through the real DTO pipeline', async () => {
    await create('PEN-001');
    await create('PEN-002');
    const response = await request(app.getHttpServer())
      .get('/api/v1/products')
      .set('Authorization', 'Bearer account-a')
      .query({
        page: 2,
        page_size: 1,
        q: 'bút',
        is_featured: 'false',
        in_stock: 'false',
        price_min: '0',
        price_max: '20000',
        sort_by: 'price_vnd',
        sort_order: 'ASC',
      })
      .expect(200);
    expect(response.body.data).toMatchObject({
      page: 2,
      page_size: 1,
      total: 2,
      total_pages: 2,
      has_previous: true,
      has_next: false,
    });
    expect(response.body.data.items).toHaveLength(1);
    expect(repo.findList.mock.calls[0]).toEqual([
      ownerA,
      expect.objectContaining({
        page: 2,
        page_size: 1,
        is_featured: false,
        in_stock: false,
        sort_by: 'price_vnd',
        sort_order: 'ASC',
      }),
    ]);
  });

  it('rejects invalid IDs, fields, filters and conflicting ranges', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/products/not-a-uuid')
      .set('Authorization', 'Bearer account-a')
      .expect(400);
    await request(app.getHttpServer())
      .get('/api/v1/products')
      .set('Authorization', 'Bearer account-a')
      .query({ is_featured: 'yes' })
      .expect(400);
    await request(app.getHttpServer())
      .get('/api/v1/products')
      .set('Authorization', 'Bearer account-a')
      .query({ page_size: 101 })
      .expect(400);
    const range = await request(app.getHttpServer())
      .get('/api/v1/products')
      .set('Authorization', 'Bearer account-a')
      .query({ price_min: '200', price_max: '100' })
      .expect(400);
    expect(range.body.code).toBe('PRODUCT_INVALID_FILTER');
    await request(app.getHttpServer())
      .post('/api/v1/products')
      .set('Authorization', 'Bearer account-a')
      .send({ sku: 'PEN', name: 'Bút', price_vnd: '100', user_id: ownerB })
      .expect(400);
  });

  it('rejects empty PATCH and stale update/delete versions', async () => {
    const created = await create();
    const url = `/api/v1/products/${created.body.data.id}`;
    await request(app.getHttpServer())
      .patch(url)
      .set('Authorization', 'Bearer account-a')
      .send({ row_version: 1 })
      .expect(400);
    await request(app.getHttpServer())
      .patch(url)
      .set('Authorization', 'Bearer account-a')
      .send({ name: 'Updated', row_version: 1 })
      .expect(200);
    const stale = await request(app.getHttpServer())
      .patch(url)
      .set('Authorization', 'Bearer account-a')
      .send({ name: 'Outdated', row_version: 1 })
      .expect(409);
    expect(stale.body.code).toBe('PRODUCT_VERSION_CONFLICT');
    await request(app.getHttpServer())
      .delete(url)
      .set('Authorization', 'Bearer account-a')
      .query({ row_version: 1 })
      .expect(409);
    await request(app.getHttpServer())
      .delete(url)
      .set('Authorization', 'Bearer account-a')
      .expect(400);
  });

  it('documents CRUD routes, typed pagination, inherited filters and update fields', () => {
    const doc = SwaggerModule.createDocument(
      app,
      new DocumentBuilder().addBearerAuth(undefined, 'access-token').build(),
    );
    expect(doc.paths['/api/v1/products']).toHaveProperty('get');
    expect(doc.paths['/api/v1/products']).toHaveProperty('post');
    expect(doc.paths['/api/v1/products/{id}']).toHaveProperty('get');
    expect(doc.paths['/api/v1/products/{id}']).toHaveProperty('patch');
    expect(doc.paths['/api/v1/products/{id}']).toHaveProperty('delete');
    const schema = doc.components!.schemas!;
    expect(schema.ProductListDto).toHaveProperty('properties.items.items.$ref');
    expect(schema.UpdateProductDto).toHaveProperty('properties.row_version');
    const parameters = doc.paths['/api/v1/products'].get!.parameters as {
      name: string;
    }[];
    expect(parameters.map((param) => param.name)).toEqual(
      expect.arrayContaining([
        'q',
        'page',
        'page_size',
        'sort_by',
        'sort_order',
        'status',
        'category',
        'is_featured',
        'in_stock',
        'price_min',
        'price_max',
        'created_from',
        'created_to',
      ]),
    );
  });
});
