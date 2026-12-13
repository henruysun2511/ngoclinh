import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ProductStatus } from '../../constants/products.constant';

export class ProductResponseDto {
  @ApiProperty({
    example: '43d2b625-5a9c-4b46-a7dc-596a90175c10',
    description: 'Định danh sản phẩm',
  })
  id: string;

  @ApiProperty({ example: 'PEN-001', description: 'Mã sản phẩm' })
  sku: string;

  @ApiProperty({ example: 'Bút bi xanh', description: 'Tên sản phẩm' })
  name: string;

  @ApiPropertyOptional({
    example: 'Ngòi 0.5 mm',
    nullable: true,
    description: 'Mô tả sản phẩm',
  })
  description: string | null;

  @ApiPropertyOptional({
    example: 'Văn phòng phẩm',
    nullable: true,
    description: 'Danh mục sản phẩm',
  })
  category: string | null;

  @ApiProperty({
    example: '15000',
    description: 'Giá VND nguyên đồng, dạng chuỗi',
    type: String,
  })
  price_vnd: string;

  @ApiProperty({ example: 100, description: 'Số lượng tồn kho' })
  stock: number;

  @ApiProperty({
    enum: ProductStatus,
    example: ProductStatus.ACTIVE,
    description: 'Trạng thái sản phẩm',
  })
  status: ProductStatus;

  @ApiProperty({ example: false, description: 'Sản phẩm nổi bật' })
  is_featured: boolean;

  @ApiProperty({ example: 1, description: 'Phiên bản để cập nhật hoặc xóa' })
  row_version: number;

  @ApiProperty({
    example: '2026-12-13T08:00:00.000Z',
    description: 'Thời điểm tạo',
  })
  created_at: Date;

  @ApiProperty({
    example: '2026-12-13T08:00:00.000Z',
    description: 'Thời điểm cập nhật',
  })
  updated_at: Date;
}
