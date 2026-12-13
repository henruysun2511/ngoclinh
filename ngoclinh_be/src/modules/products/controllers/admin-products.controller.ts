import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Roles } from '../../../common/decorators/roles.decorator';
import { UserRole } from '../../../common/enums/user-role.enum';
import { ApiResponse } from '../../../common/response/api-response';
import { SwaggerDoc } from '../../../common/swagger/swagger-doc';
import { AdminProductQueryDto } from '../dto/request/admin-product-query.dto';
import { CreateProductDto } from '../dto/request/create-product.dto';
import { UpdateProductDto } from '../dto/request/update-product.dto';
import { DeleteProductDto } from '../dto/request/delete-product.dto';
import {
  ProductAdminDto,
  ProductAdminListDto,
} from '../dto/response/product-admin.dto';
import { ProductsService } from '../services/products.service';

@ApiTags('Products (Admin Sample)')
@Controller({ path: 'admin', version: '1' })
export class AdminProductsController {
  constructor(private readonly products: ProductsService) {}

  @Get('products')
  @Roles(UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Danh sách sản phẩm toàn hệ thống, có thể lọc tutor',
    responseType: ProductAdminListDto,
    bearerAuth: true,
  })
  async findAll(@Query() query: AdminProductQueryDto) {
    return ApiResponse.success(
      await this.products.findAllForAdmin(query),
      'Lấy danh sách sản phẩm thành công',
    );
  }

  @Get('products/:id')
  @Roles(UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Chi tiết sản phẩm của bất kỳ tutor nào',
    responseType: ProductAdminDto,
    bearerAuth: true,
  })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return ApiResponse.success(
      await this.products.findOneForAdmin(id),
      'Lấy sản phẩm thành công',
    );
  }

  @Post('tutors/:tutorId/products')
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Tạo sản phẩm cho một tutor hoạt động',
    bodyType: CreateProductDto,
    responseType: ProductAdminDto,
    status: 201,
    bearerAuth: true,
  })
  async create(
    @Param('tutorId', ParseUUIDPipe) tutorId: string,
    @Body() dto: CreateProductDto,
  ) {
    return ApiResponse.success(
      await this.products.createForAdmin(tutorId, dto),
      'Tạo sản phẩm thành công',
      HttpStatus.CREATED,
    );
  }

  @Patch('products/:id')
  @Roles(UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Cập nhật sản phẩm của tutor, vẫn kiểm tra phiên bản',
    bodyType: UpdateProductDto,
    responseType: ProductAdminDto,
    bearerAuth: true,
  })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateProductDto,
  ) {
    return ApiResponse.success(
      await this.products.updateForAdmin(id, dto),
      'Cập nhật sản phẩm thành công',
    );
  }

  @Delete('products/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Xóa mềm sản phẩm của tutor, vẫn kiểm tra phiên bản',
    status: 204,
    bearerAuth: true,
  })
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @Query() query: DeleteProductDto,
  ): Promise<void> {
    return this.products.removeForAdmin(id, query.row_version);
  }
}
