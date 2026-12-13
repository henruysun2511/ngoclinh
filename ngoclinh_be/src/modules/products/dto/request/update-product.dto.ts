import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsInt, Max, Min } from 'class-validator';
import { CreateProductDto } from './create-product.dto';

export class UpdateProductDto extends PartialType(CreateProductDto, {
  skipNullProperties: false,
}) {
  @ApiProperty({
    example: 1,
    description: 'Phiên bản sản phẩm đang chỉnh sửa, lấy từ API chi tiết',
  })
  @IsInt({ message: 'Phiên bản phải là số nguyên' })
  @Min(1, { message: 'Phiên bản phải lớn hơn hoặc bằng 1' })
  @Max(2147483647, { message: 'Phiên bản vượt giới hạn cho phép' })
  row_version: number;
}
