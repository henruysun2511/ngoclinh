import { Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsString,
  Length,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import { trimString } from '../../../../common/utils/string.util';
import { ProductStatus } from '../../constants/products.constant';

export class CreateProductDto {
  @ApiProperty({
    example: 'PEN-001',
    description:
      'SKU duy nhất trong các sản phẩm chưa xóa của tài khoản; chuẩn hóa chữ hoa',
  })
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toUpperCase() : value,
  )
  @IsString({ message: 'SKU phải là chuỗi' })
  @Matches(/^[A-Z0-9][A-Z0-9_-]{0,63}$/, {
    message:
      'SKU dài 1–64 ký tự, chỉ gồm chữ không dấu, số, dấu gạch ngang hoặc gạch dưới',
  })
  sku: string;

  @ApiProperty({
    example: 'Bút bi xanh',
    description: 'Tên sản phẩm dài 1–150 ký tự',
  })
  @Transform(trimString)
  @IsString({ message: 'Tên sản phẩm phải là chuỗi' })
  @Length(1, 150, { message: 'Tên sản phẩm phải dài từ 1 đến 150 ký tự' })
  name: string;

  @ApiPropertyOptional({
    example: 'Bút bi mực xanh, ngòi 0.5 mm',
    description: 'Mô tả dạng văn bản, tối đa 2000 ký tự; null để xóa',
    nullable: true,
  })
  @ValidateIf((_object, value) => value !== undefined && value !== null)
  @Transform(trimString)
  @IsString({ message: 'Mô tả phải là chuỗi' })
  @MaxLength(2000, { message: 'Mô tả tối đa 2000 ký tự' })
  description?: string | null;

  @ApiPropertyOptional({
    example: 'Văn phòng phẩm',
    description: 'Danh mục dạng văn bản, dài 1–100 ký tự; null để xóa',
    nullable: true,
  })
  @ValidateIf((_object, value) => value !== undefined && value !== null)
  @Transform(trimString)
  @IsString({ message: 'Danh mục phải là chuỗi' })
  @Length(1, 100, { message: 'Danh mục phải dài từ 1 đến 100 ký tự' })
  category?: string | null;

  @ApiProperty({
    example: '15000',
    description:
      'Giá VND nguyên đồng, truyền chuỗi số không âm tối đa 15 chữ số',
    type: String,
  })
  @IsString({ message: 'Giá VND phải là chuỗi số nguyên' })
  @Matches(/^(0|[1-9]\d{0,14})$/, {
    message:
      'Giá VND phải là số nguyên không âm, tối đa 15 chữ số, không có số 0 thừa ở đầu',
  })
  price_vnd: string;

  @ApiPropertyOptional({
    example: 100,
    default: 0,
    description: 'Số lượng tồn kho, số nguyên không âm',
  })
  @ValidateIf((_object, value) => value !== undefined)
  @IsInt({ message: 'Tồn kho phải là số nguyên' })
  @Min(0, { message: 'Tồn kho không được âm' })
  @Max(2147483647, { message: 'Tồn kho không được vượt quá 2147483647' })
  stock?: number;

  @ApiPropertyOptional({
    enum: ProductStatus,
    example: ProductStatus.DRAFT,
    default: ProductStatus.DRAFT,
    description: 'Trạng thái sản phẩm',
  })
  @ValidateIf((_object, value) => value !== undefined)
  @IsEnum(ProductStatus, { message: 'Trạng thái sản phẩm không hợp lệ' })
  status?: ProductStatus;

  @ApiPropertyOptional({
    example: false,
    default: false,
    description: 'Có đánh dấu nổi bật hay không; body phải dùng boolean thật',
  })
  @ValidateIf((_object, value) => value !== undefined)
  @IsBoolean({ message: 'Cờ nổi bật phải là boolean' })
  is_featured?: boolean;
}
