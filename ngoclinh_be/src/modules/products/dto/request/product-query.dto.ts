import { Transform } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsISO8601,
  IsString,
  Length,
  Matches,
  ValidateIf,
} from 'class-validator';
import { BaseQueryDto } from '../../../../common/dto/base-query.dto';
import { trimString } from '../../../../common/utils/string.util';
import {
  ProductSortBy,
  ProductStatus,
} from '../../constants/products.constant';

export class ProductQueryDto extends BaseQueryDto {
  @ApiPropertyOptional({
    enum: ProductStatus,
    example: ProductStatus.ACTIVE,
    description: 'Lọc theo trạng thái',
  })
  @ValidateIf((_object, value) => value !== undefined)
  @IsEnum(ProductStatus, { message: 'Trạng thái sản phẩm không hợp lệ' })
  status?: ProductStatus;

  @ApiPropertyOptional({
    example: 'Văn phòng phẩm',
    description: 'Danh mục khớp chính xác, không phân biệt hoa thường',
  })
  @ValidateIf((_object, value) => value !== undefined)
  @Transform(trimString)
  @IsString({ message: 'Danh mục phải là chuỗi' })
  @Length(1, 100, { message: 'Danh mục phải dài từ 1 đến 100 ký tự' })
  category?: string;

  @ApiPropertyOptional({
    example: false,
    description: 'Lọc nổi bật: true hoặc false',
  })
  @ValidateIf((_object, value) => value !== undefined)
  @Transform(({ value }) =>
    value === 'true' ? true : value === 'false' ? false : value,
  )
  @IsBoolean({ message: 'Cờ nổi bật phải là true hoặc false' })
  is_featured?: boolean;

  @ApiPropertyOptional({
    example: true,
    description: 'true: còn hàng; false: hết hàng',
  })
  @ValidateIf((_object, value) => value !== undefined)
  @Transform(({ value }) =>
    value === 'true' ? true : value === 'false' ? false : value,
  )
  @IsBoolean({ message: 'Bộ lọc tồn kho phải là true hoặc false' })
  in_stock?: boolean;

  @ApiPropertyOptional({
    example: '10000',
    description: 'Giá VND nhỏ nhất, bao gồm giá trị này',
  })
  @ValidateIf((_object, value) => value !== undefined)
  @IsString({ message: 'Giá nhỏ nhất phải là chuỗi số nguyên' })
  @Matches(/^(0|[1-9]\d{0,14})$/, {
    message: 'Giá nhỏ nhất phải là số nguyên không âm tối đa 15 chữ số',
  })
  price_min?: string;

  @ApiPropertyOptional({
    example: '100000',
    description: 'Giá VND lớn nhất, bao gồm giá trị này',
  })
  @ValidateIf((_object, value) => value !== undefined)
  @IsString({ message: 'Giá lớn nhất phải là chuỗi số nguyên' })
  @Matches(/^(0|[1-9]\d{0,14})$/, {
    message: 'Giá lớn nhất phải là số nguyên không âm tối đa 15 chữ số',
  })
  price_max?: string;

  @ApiPropertyOptional({
    example: '2026-12-01T00:00:00+07:00',
    description: 'Thời điểm tạo từ, bao gồm mốc này; ISO 8601 có múi giờ',
  })
  @ValidateIf((_object, value) => value !== undefined)
  @IsISO8601({ strict: true }, { message: 'Thời điểm bắt đầu không hợp lệ' })
  @Matches(/T.*(?:Z|[+-]\d{2}:\d{2})$/, {
    message: 'Thời điểm bắt đầu phải có giờ và múi giờ',
  })
  created_from?: string;

  @ApiPropertyOptional({
    example: '2027-01-01T00:00:00+07:00',
    description:
      'Thời điểm tạo đến, không bao gồm mốc này; ISO 8601 có múi giờ',
  })
  @ValidateIf((_object, value) => value !== undefined)
  @IsISO8601({ strict: true }, { message: 'Thời điểm kết thúc không hợp lệ' })
  @Matches(/T.*(?:Z|[+-]\d{2}:\d{2})$/, {
    message: 'Thời điểm kết thúc phải có giờ và múi giờ',
  })
  created_to?: string;

  @ApiPropertyOptional({
    enum: ProductSortBy,
    example: ProductSortBy.CREATED_AT,
    default: ProductSortBy.CREATED_AT,
    description: 'Trường sắp xếp trong danh sách cho phép',
  })
  @IsEnum(ProductSortBy, { message: 'Trường sắp xếp không hợp lệ' })
  sort_by: ProductSortBy = ProductSortBy.CREATED_AT;
}
