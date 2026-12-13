import { Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsInt,
  IsString,
  IsUrl,
  Length,
  Matches,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import {
  normalizeEmail,
  trimString,
} from '../../../../common/utils/string.util';

/** Dedicated self-service DTO: authentication fields are never writable here. */
export class UpdateProfileDto {
  @ApiPropertyOptional({
    example: 'Ngọc Linh',
    description: 'Họ tên, tối đa 100 ký tự',
    maxLength: 100,
  })
  @ValidateIf((_object, value) => value !== undefined)
  @Transform(trimString)
  @IsString({ message: 'Họ tên phải là chuỗi' })
  @Length(1, 100, { message: 'Họ tên phải dài từ 1 đến 100 ký tự' })
  full_name?: string;

  @ApiPropertyOptional({
    nullable: true,
    example: '+84901234567',
    description: 'Số điện thoại liên hệ; null để xóa',
  })
  @ValidateIf((_object, value) => value !== undefined && value !== null)
  @Transform(trimString)
  @IsString({ message: 'Số điện thoại phải là chuỗi' })
  @MaxLength(32, { message: 'Số điện thoại tối đa 32 ký tự' })
  @Matches(/^\+?[0-9][0-9 ()-]{5,30}[0-9]$/, {
    message: 'Số điện thoại không hợp lệ',
  })
  phone?: string | null;

  @ApiPropertyOptional({
    nullable: true,
    example: 'contact@example.com',
    description: 'Email liên hệ; null để xóa, không đổi email đăng nhập',
  })
  @ValidateIf((_object, value) => value !== undefined && value !== null)
  @Transform(normalizeEmail)
  @IsEmail({}, { message: 'Email liên hệ không hợp lệ' })
  @MaxLength(254, { message: 'Email liên hệ tối đa 254 ký tự' })
  contact_email?: string | null;

  @ApiPropertyOptional({
    nullable: true,
    example: 'https://cdn.example.com/avatar.jpg',
    description: 'Đường dẫn ảnh đại diện; null để xóa',
  })
  @ValidateIf((_object, value) => value !== undefined && value !== null)
  @Transform(trimString)
  @IsString({ message: 'Đường dẫn ảnh đại diện phải là chuỗi' })
  @MaxLength(2048, { message: 'Đường dẫn ảnh đại diện tối đa 2048 ký tự' })
  @IsUrl(
    { protocols: ['http', 'https'], require_protocol: true, require_tld: false },
    { message: 'Đường dẫn ảnh đại diện không hợp lệ' },
  )
  avatar_url?: string | null;

  @ApiPropertyOptional({
    nullable: true,
    example: 'avatars/user-1.jpg',
    description: 'Khóa lưu trữ ảnh đại diện; null để xóa',
  })
  @ValidateIf((_object, value) => value !== undefined && value !== null)
  @Transform(trimString)
  @IsString({ message: 'Khóa ảnh đại diện phải là chuỗi' })
  @MaxLength(512, { message: 'Khóa ảnh đại diện tối đa 512 ký tự' })
  avatar_key?: string | null;

  @ApiProperty({
    example: 1,
    description: 'Phiên bản hồ sơ nhận từ GET /users/me',
    minimum: 1,
  })
  @IsInt({ message: 'Phiên bản hồ sơ phải là số nguyên' })
  @Min(1, { message: 'Phiên bản hồ sơ phải lớn hơn hoặc bằng 1' })
  row_version: number;
}
