import { Transform } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsString, MaxLength, ValidateIf } from 'class-validator';
import { PaginationQueryDto } from './pagination-query.dto';
import { SortOrder } from '../enums/sort-order.enum';
import { trimString } from '../utils/string.util';

/** Shared search, pagination and sort direction; each module whitelists its sort fields. */
export class BaseQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({
    example: 'bút',
    description: 'Từ khóa tìm kiếm, tối đa 200 ký tự',
  })
  @ValidateIf((_object, value) => value !== undefined)
  @Transform(trimString)
  @IsString({ message: 'Từ khóa phải là chuỗi' })
  @MaxLength(200, { message: 'Từ khóa tối đa 200 ký tự' })
  q?: string;

  @ApiPropertyOptional({
    enum: SortOrder,
    example: SortOrder.DESC,
    default: SortOrder.DESC,
    description: 'Chiều sắp xếp ASC hoặc DESC',
  })
  @IsEnum(SortOrder, { message: 'Chiều sắp xếp phải là ASC hoặc DESC' })
  sort_order: SortOrder = SortOrder.DESC;
}
