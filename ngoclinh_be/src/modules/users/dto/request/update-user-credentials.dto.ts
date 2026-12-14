import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsEmail,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import { normalizeEmail } from '../../../../common/utils/string.util';

export class UpdateUserCredentialsDto {
  @ApiPropertyOptional({
    example: 'tutor@example.com',
    description: 'Email đăng nhập mới (duy nhất, không phân biệt hoa thường)',
  })
  @IsOptional()
  @Transform(normalizeEmail)
  @IsEmail({}, { message: 'Email đăng nhập không hợp lệ' })
  @MaxLength(254, { message: 'Email đăng nhập tối đa 254 ký tự' })
  login_email?: string;

  @ApiPropertyOptional({
    nullable: true,
    example: 'nlinh1210',
    description: 'Tên đăng nhập mới (để trống để xóa username)',
  })
  @IsOptional()
  @Transform(({ value }) => {
    if (value === null) return null;
    if (typeof value === 'string') {
      const trimmed = value.trim().toLowerCase();
      return trimmed === '' ? null : trimmed;
    }
    return value;
  })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @IsString({ message: 'Tên đăng nhập phải là chuỗi' })
  @Matches(/^[a-z0-9._-]{3,64}$/, {
    message: 'Tên đăng nhập chỉ gồm chữ thường, số, ., _, - (3–64 ký tự)',
  })
  username?: string | null;

  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt({ message: 'row_version phải là số nguyên' })
  @Min(1, { message: 'row_version phải >= 1' })
  row_version: number;
}
