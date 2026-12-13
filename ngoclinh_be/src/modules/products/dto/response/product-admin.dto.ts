import { ApiProperty } from '@nestjs/swagger';
import { ProductResponseDto } from './product-response.dto';
import { ProductListDto } from './product-list.dto';

export class ProductAdminDto extends ProductResponseDto {
  @ApiProperty({
    example: '7ae9239b-a6fa-4a29-b4df-65598afac44a',
    description:
      'Tutor sở hữu sản phẩm; không thể chuyển chủ sở hữu bằng PATCH',
  })
  tutor_id: string;
}

export class ProductAdminListDto extends ProductListDto {
  @ApiProperty({
    type: [ProductAdminDto],
    example: [],
    description: 'Sản phẩm toàn hệ thống hoặc của tutor được lọc',
  })
  items: ProductAdminDto[];
}
