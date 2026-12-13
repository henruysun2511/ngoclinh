import { ApiProperty } from '@nestjs/swagger';
import { PaginatedResponse } from '../../../../common/response/paginated-response';
import { ProductResponseDto } from './product-response.dto';

export class ProductListDto extends PaginatedResponse<ProductResponseDto> {
  @ApiProperty({
    type: [ProductResponseDto],
    description: 'Sản phẩm trên trang hiện tại',
  })
  items: ProductResponseDto[];

  @ApiProperty({
    example: 5,
    description: 'Tổng số trang, bằng 0 khi chưa có dữ liệu',
  })
  total_pages: number;

  @ApiProperty({ example: true, description: 'Có trang tiếp theo' })
  has_next: boolean;

  @ApiProperty({ example: false, description: 'Có trang trước' })
  has_previous: boolean;
}
