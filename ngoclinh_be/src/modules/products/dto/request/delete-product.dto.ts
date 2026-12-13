import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Max, Min } from 'class-validator';

export class DeleteProductDto {
  @ApiProperty({
    example: 1,
    description:
      'Phiên bản hiện tại; truyền bằng query ?row_version=1 để tránh xóa bản vừa được sửa',
  })
  @Type(() => Number)
  @IsInt({ message: 'Phiên bản phải là số nguyên' })
  @Min(1, { message: 'Phiên bản phải lớn hơn hoặc bằng 1' })
  @Max(2147483647, { message: 'Phiên bản vượt giới hạn cho phép' })
  row_version: number;
}
