import { AdminProductQueryDto } from '@/modules/products/dto/request/admin-product-query.dto';
import { DataSource, QueryFailedError, Repository } from 'typeorm';
import { ProductRepository } from '@/modules/products/repositories/product.repository';
import { Product } from '@/modules/products/entities/product.entity';
import { User } from '@/modules/users/entities/user.entity';
import { ProductQueryDto } from '@/modules/products/dto/request/product-query.dto';
import { ProductSortBy } from '@/modules/products/constants/products.constant';
import { SortOrder } from '@/common/enums/sort-order.enum';

// Build actual TypeORM SQL metadata without initialize(), sockets, schema sync or migrations.
class OfflineDataSource extends DataSource {
  prepareMetadata(): Promise<void> {
    return this.buildMetadatas();
  }
}

describe('ProductRepository PostgreSQL query generation (no database)', () => {
  let source: OfflineDataSource;
  let ormRepo: Repository<Product>;
  let repository: ProductRepository;
  beforeAll(async () => {
    source = new OfflineDataSource({
      type: 'postgres',
      entities: [User, Product],
      invalidWhereValuesBehavior: { null: 'throw', undefined: 'throw' },
    });
    await source.prepareMetadata();
    ormRepo = source.getRepository(Product);
    repository = new ProductRepository(ormRepo);
  });
  afterEach(() => jest.restoreAllMocks());

  it('generates owner and soft-delete predicates, escaped search, false filters and stable pagination', async () => {
    const query = ormRepo.createQueryBuilder('product');
    jest.spyOn(ormRepo, 'createQueryBuilder').mockReturnValue(query);
    jest.spyOn(query, 'getManyAndCount').mockResolvedValue([[], 0]);
    const filters = Object.assign(new ProductQueryDto(), {
      q: '50%_off!',
      is_featured: false,
      in_stock: false,
      price_min: '0',
      price_max: '20000',
      page: 3,
      page_size: 10,
      sort_by: ProductSortBy.PRICE_VND,
      sort_order: SortOrder.ASC,
    });
    await repository.findList('owner-id', filters);
    const [sql, parameters] = query.getQueryAndParameters();
    expect(sql).toContain('"product"."user_id" = $1');
    expect(sql).toContain('"product"."deleted_at" IS NULL');
    expect(sql).toContain("ESCAPE '!'");
    expect(parameters).toContain('%50!%!_off!!%');
    expect(parameters).toContain(false);
    expect(sql).toContain('"product"."stock" = 0');
    expect(sql).toContain(
      'ORDER BY "product"."price_vnd" ASC, "product"."id" ASC',
    );
    expect(sql).toContain('LIMIT 10 OFFSET 20');
    expect(sql).not.toContain('50%_off!');
  });

  it('generates conditional updates that cannot overwrite a different owner or version', async () => {
    const query = ormRepo.createQueryBuilder().update(Product);
    jest.spyOn(ormRepo, 'createQueryBuilder').mockReturnValue(query as never);
    jest
      .spyOn(query, 'execute')
      .mockResolvedValue({ affected: 0, raw: [], generatedMaps: [] });
    expect(
      await repository.update('product-id', 'owner-id', 7, { stock: 0 }),
    ).toBeNull();
    const [sql, parameters] = query.getQueryAndParameters();
    expect(sql).toContain('"row_version" = "row_version" + 1');
    expect(sql).toContain('"user_id" =');
    expect(sql).toContain('"deleted_at" IS NULL');
    expect(parameters).toEqual(
      expect.arrayContaining(['product-id', 'owner-id', 7]),
    );
  });

  it('generates a scoped soft delete that checks row_version', async () => {
    const query = ormRepo.createQueryBuilder().softDelete();
    jest.spyOn(ormRepo, 'createQueryBuilder').mockReturnValue(query as never);
    jest
      .spyOn(query, 'execute')
      .mockResolvedValue({ affected: 1, raw: [], generatedMaps: [] });
    expect(await repository.softDelete('product-id', 'owner-id', 7)).toBe(true);
    const [sql, parameters] = query.getQueryAndParameters();
    expect(sql).toContain(
      'UPDATE "products" SET "deleted_at" = CURRENT_TIMESTAMP',
    );
    expect(sql).toContain('"row_version" = "row_version" + 1');
    expect(parameters).toEqual(
      expect.arrayContaining(['product-id', 'owner-id', 7]),
    );
  });

  it('provides an explicitly separate administrative query with optional tutor filtering', async () => {
    const query = ormRepo.createQueryBuilder('product');
    jest.spyOn(ormRepo, 'createQueryBuilder').mockReturnValue(query);
    jest.spyOn(query, 'getManyAndCount').mockResolvedValue([[], 0]);
    await repository.findListForAdmin(
      Object.assign(new AdminProductQueryDto(), { tutor_id: 'owner-id' }),
    );
    expect(query.getQueryAndParameters()[1]).toContain('owner-id');
    expect(query.getSql()).toContain('"product"."deleted_at" IS NULL');
  });

  it('refuses an undefined owner in tutor resource lookup', async () => {
    await expect(
      repository.findById('product-id', undefined as unknown as string),
    ).rejects.toThrow(/undefined/);
  });

  it('maps only the SKU unique-index violation to a domain conflict', async () => {
    const error = new QueryFailedError(
      'INSERT',
      [],
      Object.assign(new Error('duplicate'), {
        code: '23505',
        constraint: 'uq_products_user_sku',
      }),
    );
    jest.spyOn(ormRepo, 'save').mockRejectedValueOnce(error);
    await expect(repository.save(new Product())).rejects.toMatchObject({
      code: 'PRODUCT_SKU_ALREADY_EXISTS',
    });
    const unrelated = new Error('connection unavailable');
    jest.spyOn(ormRepo, 'save').mockRejectedValueOnce(unrelated);
    await expect(repository.save(new Product())).rejects.toBe(unrelated);
  });
});
