import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsUUID, ValidateIf } from 'class-validator';
import { ProductQueryDto } from './product-query.dto';

export class AdminProductQueryDto extends ProductQueryDto {
  @ApiPropertyOptional({
    example: '7ae9239b-a6fa-4a29-b4df-65598afac44a',
    description: 'Lọc sản phẩm theo tutor; chỉ có trên API admin',
  })
  @ValidateIf((_object, value) => value !== undefined)
  @IsUUID('4', { message: 'Định danh tutor phải là UUID v4' })
  tutor_id?: string;
}
