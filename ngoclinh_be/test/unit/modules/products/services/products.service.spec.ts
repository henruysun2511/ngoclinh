import { UserRepository } from '@/modules/users/repositories/user.repository';
import { ProductsService } from '@/modules/products/services/products.service';
import { ProductRepository } from '@/modules/products/repositories/product.repository';
import { ProductMapper } from '@/modules/products/mapper/product.mapper';
import { Product } from '@/modules/products/entities/product.entity';
import { ProductQueryDto } from '@/modules/products/dto/request/product-query.dto';
import { ProductStatus } from '@/modules/products/constants/products.constant';

const owner = 'owner';
const product = () =>
  Object.assign(new Product(), {
    id: 'product-id',
    user_id: owner,
    sku: 'PEN-001',
    name: 'Bút',
    price_vnd: '15000',
    stock: 5,
    is_featured: true,
    status: ProductStatus.ACTIVE,
    description: null,
    category: null,
    row_version: 1,
  });

describe('ProductsService', () => {
  const repo = {
    findList: jest.fn(),
    findById: jest.fn(),
    findBySku: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
    softDelete: jest.fn(),
  };
  const service = new ProductsService(
    repo as unknown as ProductRepository,
    new ProductMapper(),
    { findById: jest.fn() } as unknown as UserRepository,
  );
  beforeEach(() => {
    jest.resetAllMocks();
    repo.findById.mockResolvedValue(product());
    repo.findBySku.mockResolvedValue(null);
  });

  it('returns page metadata and safe fields scoped to the owner', async () => {
    const query = Object.assign(new ProductQueryDto(), {
      page: 2,
      page_size: 10,
    });
    repo.findList.mockResolvedValue([[product()], 25]);
    const response = await service.findAll(owner, query);
    expect(repo.findList).toHaveBeenCalledWith(owner, query);
    expect(response).toMatchObject({
      page: 2,
      page_size: 10,
      total: 25,
      total_pages: 3,
      has_next: true,
      has_previous: true,
    });
    expect(response.items[0]).not.toHaveProperty('user_id');
    expect(response.items[0]).not.toHaveProperty('deleted_at');
  });

  it('returns empty metadata with no fabricated pages', async () => {
    repo.findList.mockResolvedValue([[], 0]);
    expect(await service.findAll(owner, new ProductQueryDto())).toMatchObject({
      items: [],
      total: 0,
      total_pages: 0,
      has_next: false,
      has_previous: false,
    });
  });

  it.each([
    { price_min: '20', price_max: '10' },
    {
      created_from: '2026-12-14T00:00:00Z',
      created_to: '2026-12-13T00:00:00Z',
    },
  ])('rejects inverted ranges before querying %j', async (range) => {
    await expect(
      service.findAll(owner, Object.assign(new ProductQueryDto(), range)),
    ).rejects.toMatchObject({ code: 'PRODUCT_INVALID_FILTER' });
    expect(repo.findList).not.toHaveBeenCalled();
  });

  it('returns 404 for missing or out-of-scope products', async () => {
    repo.findById.mockResolvedValue(null);
    await expect(service.findOne('foreign-id', owner)).rejects.toMatchObject({
      code: 'PRODUCT_NOT_FOUND',
    });
    expect(repo.findById).toHaveBeenCalledWith('foreign-id', owner);
  });

  it('takes ownership from the session and uses explicit create defaults', async () => {
    repo.create.mockImplementation((data: Partial<Product>) =>
      Object.assign(new Product(), data),
    );
    repo.save.mockImplementation(async (data: Product) => ({
      ...data,
      id: 'new-id',
    }));
    await service.create(owner, { sku: 'NEW', name: 'New', price_vnd: '0' });
    expect(repo.create).toHaveBeenCalledWith({
      user_id: owner,
      sku: 'NEW',
      name: 'New',
      price_vnd: '0',
      stock: 0,
      is_featured: false,
      status: ProductStatus.DRAFT,
      description: null,
      category: null,
    });
  });

  it('rejects a duplicate SKU', async () => {
    repo.findBySku.mockResolvedValue(product());
    await expect(
      service.create(owner, { sku: 'PEN-001', name: 'New', price_vnd: '0' }),
    ).rejects.toMatchObject({ code: 'PRODUCT_SKU_ALREADY_EXISTS' });
    expect(repo.save).not.toHaveBeenCalled();
  });

  it('preserves omitted fields and accepts false, zero and null on update', async () => {
    repo.update.mockResolvedValue({
      ...product(),
      stock: 0,
      is_featured: false,
      description: null,
      row_version: 2,
    });
    await service.update('product-id', owner, {
      stock: 0,
      is_featured: false,
      description: null,
      row_version: 1,
    });
    expect(repo.update).toHaveBeenCalledWith('product-id', owner, 1, {
      stock: 0,
      is_featured: false,
      description: null,
    });
  });

  it('rejects stale versions before writing', async () => {
    await expect(
      service.update('product-id', owner, { name: 'New', row_version: 2 }),
    ).rejects.toMatchObject({ code: 'PRODUCT_VERSION_CONFLICT' });
    expect(repo.update).not.toHaveBeenCalled();
  });

  it('detects a concurrent update after the initial read', async () => {
    repo.update.mockResolvedValue(null);
    await expect(
      service.update('product-id', owner, { name: 'New', row_version: 1 }),
    ).rejects.toMatchObject({ code: 'PRODUCT_VERSION_CONFLICT' });
  });

  it('rejects a PATCH containing only row_version', async () => {
    await expect(
      service.update('product-id', owner, { row_version: 1 }),
    ).rejects.toMatchObject({ code: 'PRODUCT_EMPTY_UPDATE' });
    expect(repo.update).not.toHaveBeenCalled();
  });

  it('soft-deletes using the owner and expected version', async () => {
    repo.softDelete.mockResolvedValue(true);
    await service.remove('product-id', owner, 1);
    expect(repo.softDelete).toHaveBeenCalledWith('product-id', owner, 1);
  });

  it('does not delete when another write wins the race', async () => {
    repo.softDelete.mockResolvedValue(false);
    await expect(service.remove('product-id', owner, 1)).rejects.toMatchObject({
      code: 'PRODUCT_VERSION_CONFLICT',
    });
  });
});
