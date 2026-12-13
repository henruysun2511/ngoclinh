import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Max, Min } from 'class-validator';

export class UserVersionDto {
  @ApiProperty({
    example: 1,
    description: 'Phiên bản tài khoản đang chỉnh sửa',
  })
  @IsInt({ message: 'Phiên bản phải là số nguyên' })
  @Min(1, { message: 'Phiên bản phải lớn hơn hoặc bằng 1' })
  @Max(2147483647, { message: 'Phiên bản vượt giới hạn cho phép' })
  row_version: number;
}
