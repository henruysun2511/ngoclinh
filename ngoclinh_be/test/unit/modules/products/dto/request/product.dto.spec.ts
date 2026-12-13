import { createValidationPipe } from '@/common/pipes/validation.pipe';
import { ProductQueryDto } from '@/modules/products/dto/request/product-query.dto';
import { CreateProductDto } from '@/modules/products/dto/request/create-product.dto';
import { UpdateProductDto } from '@/modules/products/dto/request/update-product.dto';
import { ProductSortBy } from '@/modules/products/constants/products.constant';
import { SortOrder } from '@/common/enums/sort-order.enum';

const pipe = createValidationPipe();
const create = { sku: 'PEN-001', name: 'Bút bi', price_vnd: '15000' };

describe('Product DTOs', () => {
  it('applies pagination defaults and a safe sort', async () => {
    const result = await pipe.transform(
      {},
      { type: 'query', metatype: ProductQueryDto },
    );
    expect(result).toMatchObject({
      page: 1,
      page_size: 20,
      sort_by: ProductSortBy.CREATED_AT,
      sort_order: SortOrder.DESC,
    });
    expect(result.skip).toBe(0);
  });

  it('parses false without losing the filter and handles numeric pagination', async () => {
    const result = await pipe.transform(
      { is_featured: 'false', in_stock: 'false', page: '3', page_size: '10' },
      { type: 'query', metatype: ProductQueryDto },
    );
    expect(result).toMatchObject({
      is_featured: false,
      in_stock: false,
      page: 3,
      page_size: 10,
    });
    expect(result.skip).toBe(20);
  });

  it.each([
    { page: '0' },
    { page: '1.5' },
    { page: '1000001' },
    { page_size: '101' },
    { page_size: '-1' },
    { is_featured: 'yes' },
    { in_stock: '0' },
    { status: 'unknown' },
    { sort_by: 'name; DROP TABLE products' },
    { sort_order: 'invalid' },
    { price_min: '-1' },
    { price_max: '1.5' },
    { created_from: '2026-02-30T00:00:00Z' },
    { created_to: '2026-12-13' },
    { user_id: 'injected' },
    { q: ['one', 'two'] },
  ])('rejects invalid or unrecognized query input %j', async (input) => {
    await expect(
      pipe.transform(input, { type: 'query', metatype: ProductQueryDto }),
    ).rejects.toThrow();
  });

  it('trims fields, normalizes SKU and keeps money as a string', async () => {
    const result = await pipe.transform(
      {
        ...create,
        sku: ' pen-001 ',
        name: ' Bút bi ',
        price_vnd: '999999999999999',
      },
      { type: 'body', metatype: CreateProductDto },
    );
    expect(result).toMatchObject({
      sku: 'PEN-001',
      name: 'Bút bi',
      price_vnd: '999999999999999',
    });
  });

  it.each([
    { price_vnd: 15000 },
    { price_vnd: '01' },
    { price_vnd: '1000000000000000' },
    { stock: -1 },
    { stock: '10' },
    { is_featured: 'false' },
    { name: '   ' },
    { name: null },
    { status: null },
    { user_id: 'injected' },
  ])('rejects invalid or protected create fields %j', async (input) => {
    await expect(
      pipe.transform(
        { ...create, ...input },
        { type: 'body', metatype: CreateProductDto },
      ),
    ).rejects.toThrow();
  });

  it('does not apply create defaults to PATCH and allows clearing nullable fields', async () => {
    const result = await pipe.transform(
      { description: null, is_featured: false, stock: 0, row_version: 1 },
      { type: 'body', metatype: UpdateProductDto },
    );
    expect(result).toMatchObject({
      description: null,
      is_featured: false,
      stock: 0,
      row_version: 1,
    });
    expect(result.sku).toBeUndefined();
    expect(result.status).toBeUndefined();
  });

  it.each([
    { name: null },
    { price_vnd: null },
    { stock: null },
    { is_featured: null },
    { row_version: '1' },
  ])('rejects invalid nulls or types in PATCH %j', async (input) => {
    await expect(
      pipe.transform(
        { row_version: 1, ...input },
        { type: 'body', metatype: UpdateProductDto },
      ),
    ).rejects.toThrow();
  });
});
