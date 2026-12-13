import { Injectable } from '@nestjs/common';
import { ProductRepository } from '../repositories/product.repository';
import { ProductMapper } from '../mapper/product.mapper';
import { UserRepository } from '../../users/repositories/user.repository';
import { UserRole } from '../../../common/enums/user-role.enum';
import { AdminProductQueryDto } from '../dto/request/admin-product-query.dto';
import {
  ProductAdminDto,
  ProductAdminListDto,
} from '../dto/response/product-admin.dto';
import { InvalidProductTutorException } from '../exceptions/product.exception';
import { CreateProductDto } from '../dto/request/create-product.dto';
import { UpdateProductDto } from '../dto/request/update-product.dto';
import { ProductQueryDto } from '../dto/request/product-query.dto';
import { ProductResponseDto } from '../dto/response/product-response.dto';
import { ProductListDto } from '../dto/response/product-list.dto';
import { Product } from '../entities/product.entity';
import { ProductStatus } from '../constants/products.constant';
import {
  EmptyProductUpdateException,
  InvalidProductFilterException,
  ProductNotFoundException,
  ProductSkuAlreadyExistsException,
  ProductVersionConflictException,
} from '../exceptions/product.exception';

@Injectable()
export class ProductsService {
  constructor(
    private readonly products: ProductRepository,
    private readonly mapper: ProductMapper,
    private readonly users: UserRepository,
  ) {}

  async findAll(
    userId: string,
    query: ProductQueryDto,
  ): Promise<ProductListDto> {
    this.validateFilters(query);
    const [items, total] = await this.products.findList(userId, query);
    return this.mapper.toList(items, total, query.page, query.page_size);
  }

  private validateFilters(query: ProductQueryDto): void {
    if (
      query.price_min !== undefined &&
      query.price_max !== undefined &&
      BigInt(query.price_min) > BigInt(query.price_max)
    ) {
      throw new InvalidProductFilterException(
        'price_max',
        'Giá lớn nhất phải lớn hơn hoặc bằng giá nhỏ nhất',
      );
    }
    if (
      query.created_from !== undefined &&
      query.created_to !== undefined &&
      Date.parse(query.created_from) >= Date.parse(query.created_to)
    ) {
      throw new InvalidProductFilterException(
        'created_to',
        'Thời điểm kết thúc phải sau thời điểm bắt đầu',
      );
    }
  }

  async findAllForAdmin(
    query: AdminProductQueryDto,
  ): Promise<ProductAdminListDto> {
    this.validateFilters(query);
    const [items, total] = await this.products.findListForAdmin(query);
    return this.mapper.toAdminList(items, total, query.page, query.page_size);
  }

  private async requireProductForAdmin(id: string): Promise<Product> {
    const product = await this.products.findByIdForAdmin(id);
    if (!product) throw new ProductNotFoundException();
    return product;
  }

  async findOneForAdmin(id: string): Promise<ProductAdminDto> {
    return this.mapper.toAdminResponse(await this.requireProductForAdmin(id));
  }

  async createForAdmin(
    tutorId: string,
    dto: CreateProductDto,
  ): Promise<ProductAdminDto> {
    const tutor = await this.users.findById(tutorId);
    if (!tutor?.is_active || tutor.role !== UserRole.TUTOR)
      throw new InvalidProductTutorException();
    return this.mapper.withOwner(await this.create(tutorId, dto), tutorId);
  }

  async updateForAdmin(
    id: string,
    dto: UpdateProductDto,
  ): Promise<ProductAdminDto> {
    const product = await this.requireProductForAdmin(id);
    return this.mapper.withOwner(
      await this.update(id, product.user_id, dto),
      product.user_id,
    );
  }

  async removeForAdmin(id: string, version: number): Promise<void> {
    const product = await this.requireProductForAdmin(id);
    return this.remove(id, product.user_id, version);
  }

  private async requireProduct(id: string, userId: string): Promise<Product> {
    const product = await this.products.findById(id, userId);
    if (!product) throw new ProductNotFoundException();
    return product;
  }

  async findOne(id: string, userId: string): Promise<ProductResponseDto> {
    return this.mapper.toResponse(await this.requireProduct(id, userId));
  }

  async create(
    userId: string,
    dto: CreateProductDto,
  ): Promise<ProductResponseDto> {
    if (await this.products.findBySku(dto.sku, userId))
      throw new ProductSkuAlreadyExistsException();
    // Explicit mapping prevents ownership, IDs or row_version from being mass assigned.
    const product = this.products.create({
      user_id: userId,
      sku: dto.sku,
      name: dto.name,
      price_vnd: dto.price_vnd,
      description: dto.description ?? null,
      category: dto.category ?? null,
      stock: dto.stock ?? 0,
      status: dto.status ?? ProductStatus.DRAFT,
      is_featured: dto.is_featured ?? false,
    });
    return this.mapper.toResponse(await this.products.save(product));
  }

  async update(
    id: string,
    userId: string,
    dto: UpdateProductDto,
  ): Promise<ProductResponseDto> {
    const changes: Partial<Product> = {};
    if (dto.sku !== undefined) changes.sku = dto.sku;
    if (dto.name !== undefined) changes.name = dto.name;
    if (dto.description !== undefined) changes.description = dto.description;
    if (dto.category !== undefined) changes.category = dto.category;
    if (dto.price_vnd !== undefined) changes.price_vnd = dto.price_vnd;
    if (dto.stock !== undefined) changes.stock = dto.stock;
    if (dto.status !== undefined) changes.status = dto.status;
    if (dto.is_featured !== undefined) changes.is_featured = dto.is_featured;
    if (!Object.keys(changes).length) throw new EmptyProductUpdateException();

    const current = await this.requireProduct(id, userId);
    if (current.row_version !== dto.row_version)
      throw new ProductVersionConflictException();
    if (dto.sku !== undefined && dto.sku !== current.sku) {
      const duplicate = await this.products.findBySku(dto.sku, userId);
      if (duplicate && duplicate.id !== id)
        throw new ProductSkuAlreadyExistsException();
    }
    const updated = await this.products.update(
      id,
      userId,
      dto.row_version,
      changes,
    );
    if (!updated) throw new ProductVersionConflictException();
    return this.mapper.toResponse(updated);
  }

  async remove(id: string, userId: string, version: number): Promise<void> {
    const current = await this.requireProduct(id, userId);
    if (current.row_version !== version)
      throw new ProductVersionConflictException();
    if (!(await this.products.softDelete(id, userId, version)))
      throw new ProductVersionConflictException();
  }
}
