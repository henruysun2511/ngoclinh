import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsByteLength,
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  Length,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { UserRole } from '../../../../common/enums/user-role.enum';
import {
  MAX_PASSWORD_BYTES,
  MIN_PASSWORD_LENGTH,
} from '../../../auth/constants/auth.constant';
import {
  normalizeEmail,
  trimString,
} from '../../../../common/utils/string.util';

export class CreateUserDto {
  @ApiProperty({
    example: 'tutor@example.com',
    description: 'Email đăng nhập duy nhất, không phân biệt hoa thường',
  })
  @Transform(normalizeEmail)
  @IsEmail({}, { message: 'Email đăng nhập không hợp lệ' })
  @MaxLength(254, { message: 'Email đăng nhập tối đa 254 ký tự' })
  login_email: string;

  @ApiPropertyOptional({
    example: 'nlinh1210',
    description: 'Tên đăng nhập (chữ thường, số, ., _, -; 3–64 ký tự)',
  })
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' && value.trim() === ''
      ? undefined
      : normalizeEmail({ value } as never),
  )
  @IsString({ message: 'Tên đăng nhập phải là chuỗi' })
  @Matches(/^[a-z0-9._-]{3,64}$/, {
    message: 'Tên đăng nhập chỉ gồm chữ thường, số, ., _, - (3–64 ký tự)',
  })
  username?: string;

  @ApiProperty({ example: 'Ngọc Linh', description: 'Họ tên dài 1–100 ký tự' })
  @Transform(trimString)
  @IsString({ message: 'Họ tên phải là chuỗi' })
  @Length(1, 100, { message: 'Họ tên phải dài từ 1 đến 100 ký tự' })
  full_name: string;

  @ApiProperty({
    example: 'Initial-example-password-2026',
    writeOnly: true,
    description: 'Mật khẩu ban đầu có ít nhất 8 ký tự, tối đa 72 byte UTF-8',
  })
  @IsString({ message: 'Mật khẩu phải là chuỗi' })
  @MinLength(MIN_PASSWORD_LENGTH, {
    message: 'Mật khẩu phải có ít nhất 8 ký tự',
  })
  @IsByteLength(0, MAX_PASSWORD_BYTES, {
    message: 'Mật khẩu quá dài, vui lòng rút ngắn',
  })
  password: string;

  @ApiProperty({
    example: 'Initial-example-password-2026',
    writeOnly: true,
    description: 'Xác nhận mật khẩu ban đầu',
  })
  @IsString({ message: 'Xác nhận mật khẩu phải là chuỗi' })
  @MaxLength(72, { message: 'Xác nhận mật khẩu tối đa 72 ký tự' })
  confirm_password: string;

  @ApiPropertyOptional({
    enum: UserRole,
    example: UserRole.TUTOR,
    default: UserRole.TUTOR,
    description: 'Vai trò tài khoản được cấp; chỉ admin được sử dụng API này',
  })
  @IsEnum(UserRole, { message: 'Vai trò phải là admin hoặc tutor' })
  role: UserRole = UserRole.TUTOR;
}
