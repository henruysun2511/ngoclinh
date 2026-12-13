import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  EntityManager,
  IsNull,
  QueryFailedError,
  Repository,
  SelectQueryBuilder,
} from 'typeorm';
import { Product } from '../entities/product.entity';
import { ProductQueryDto } from '../dto/request/product-query.dto';
import { AdminProductQueryDto } from '../dto/request/admin-product-query.dto';
import { ProductSortBy } from '../constants/products.constant';
import { ProductSkuAlreadyExistsException } from '../exceptions/product.exception';

@Injectable()
export class ProductRepository {
  constructor(
    @InjectRepository(Product) private readonly repo: Repository<Product>,
  ) {}

  private getRepo(manager?: EntityManager): Repository<Product> {
    return manager ? manager.getRepository(Product) : this.repo;
  }

  create(data: Partial<Product>, manager?: EntityManager): Product {
    return this.getRepo(manager).create(data);
  }

  /** The unique index also handles two concurrent requests that pass the service precheck. */
  private rethrowWriteError(error: unknown): never {
    if (error instanceof QueryFailedError) {
      const driver = error.driverError as {
        code?: string;
        constraint?: string;
      };
      if (
        driver.code === '23505' &&
        driver.constraint === 'uq_products_user_sku'
      ) {
        throw new ProductSkuAlreadyExistsException();
      }
    }
    throw error;
  }

  async save(product: Product, manager?: EntityManager): Promise<Product> {
    try {
      return await this.getRepo(manager).save(product);
    } catch (error) {
      return this.rethrowWriteError(error);
    }
  }

  findById(
    id: string,
    userId: string,
    manager?: EntityManager,
  ): Promise<Product | null> {
    return this.getRepo(manager).findOneBy({
      id,
      user_id: userId,
      deleted_at: IsNull(),
    });
  }

  findBySku(
    sku: string,
    userId: string,
    manager?: EntityManager,
  ): Promise<Product | null> {
    return this.getRepo(manager).findOneBy({
      sku,
      user_id: userId,
      deleted_at: IsNull(),
    });
  }

  findList(
    userId: string,
    filters: ProductQueryDto,
    manager?: EntityManager,
  ): Promise<[Product[], number]> {
    const query = this.getRepo(manager)
      .createQueryBuilder('product')
      .where('product.user_id = :user_id', { user_id: userId });

    return this.applyListFilters(query, filters).getManyAndCount();
  }

  findByIdForAdmin(
    id: string,
    manager?: EntityManager,
  ): Promise<Product | null> {
    return this.getRepo(manager).findOneBy({ id, deleted_at: IsNull() });
  }

  findListForAdmin(
    filters: AdminProductQueryDto,
    manager?: EntityManager,
  ): Promise<[Product[], number]> {
    const query = this.getRepo(manager).createQueryBuilder('product');
    if (filters.tutor_id !== undefined)
      query.where('product.user_id = :user_id', { user_id: filters.tutor_id });
    return this.applyListFilters(query, filters).getManyAndCount();
  }

  private applyListFilters(
    query: SelectQueryBuilder<Product>,
    filters: ProductQueryDto,
  ): SelectQueryBuilder<Product> {
    if (filters.q) {
      const escaped = filters.q.replace(
        /[!%_]/g,
        (character) => '!' + character,
      );
      query.andWhere(
        `(product.name ILIKE :search ESCAPE '!' OR product.sku ILIKE :search ESCAPE '!' OR product.description ILIKE :search ESCAPE '!')`,
        { search: `%${escaped}%` },
      );
    }
    if (filters.status !== undefined)
      query.andWhere('product.status = :status', { status: filters.status });
    if (filters.category !== undefined)
      query.andWhere('LOWER(product.category) = LOWER(:category)', {
        category: filters.category,
      });
    if (filters.is_featured !== undefined)
      query.andWhere('product.is_featured = :is_featured', {
        is_featured: filters.is_featured,
      });
    if (filters.in_stock !== undefined)
      query.andWhere(
        filters.in_stock ? 'product.stock > 0' : 'product.stock = 0',
      );
    if (filters.price_min !== undefined)
      query.andWhere('product.price_vnd >= :price_min', {
        price_min: filters.price_min,
      });
    if (filters.price_max !== undefined)
      query.andWhere('product.price_vnd <= :price_max', {
        price_max: filters.price_max,
      });
    if (filters.created_from !== undefined)
      query.andWhere('product.created_at >= :created_from', {
        created_from: filters.created_from,
      });
    if (filters.created_to !== undefined)
      query.andWhere('product.created_at < :created_to', {
        created_to: filters.created_to,
      });

    // Whitelist identifiers: user input is never interpolated into SQL field names.
    const sortColumns: Record<ProductSortBy, string> = {
      [ProductSortBy.CREATED_AT]: 'product.created_at',
      [ProductSortBy.UPDATED_AT]: 'product.updated_at',
      [ProductSortBy.NAME]: 'product.name',
      [ProductSortBy.SKU]: 'product.sku',
      [ProductSortBy.PRICE_VND]: 'product.price_vnd',
      [ProductSortBy.STOCK]: 'product.stock',
    };
    return query
      .orderBy(sortColumns[filters.sort_by], filters.sort_order)
      .addOrderBy('product.id', 'ASC')
      .skip(filters.skip)
      .take(filters.page_size);
  }

  async update(
    id: string,
    userId: string,
    version: number,
    changes: Partial<Product>,
    manager?: EntityManager,
  ): Promise<Product | null> {
    try {
      const result = await this.getRepo(manager)
        .createQueryBuilder()
        .update(Product)
        .set(changes)
        .where({
          id,
          user_id: userId,
          row_version: version,
          deleted_at: IsNull(),
        })
        .returning('*')
        .execute();
      return result.affected ? (result.raw[0] as Product) : null;
    } catch (error) {
      return this.rethrowWriteError(error);
    }
  }

  async softDelete(
    id: string,
    userId: string,
    version: number,
    manager?: EntityManager,
  ): Promise<boolean> {
    const result = await this.getRepo(manager)
      .createQueryBuilder()
      .softDelete()
      .where({
        id,
        user_id: userId,
        row_version: version,
        deleted_at: IsNull(),
      })
      .execute();
    return !!result.affected;
  }
}
