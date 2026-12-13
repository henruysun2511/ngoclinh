import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import {
  IsByteLength,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import { normalizeEmail } from '../../../../common/utils/string.util';

export class LoginDto {
  @ApiProperty({
    example: 'adminmeo',
    description: 'Email đăng nhập hoặc username đã được cấp',
  })
  @Transform(normalizeEmail)
  @IsString({ message: 'Email hoặc tên đăng nhập phải là chuỗi' })
  @MaxLength(254, { message: 'Email hoặc tên đăng nhập tối đa 254 ký tự' })
  @Matches(/^([^\s@]+@[^\s@]+\.[^\s@]+|[a-z0-9._-]{3,64})$/, {
    message: 'Email hoặc tên đăng nhập không hợp lệ',
  })
  login_email: string;

  @ApiProperty({
    example: 'Example-password-2026',
    description: 'Mật khẩu, giữ nguyên khoảng trắng',
    writeOnly: true,
  })
  @IsString({ message: 'Mật khẩu phải là chuỗi' })
  @IsByteLength(1, 72, {
    message: 'Mật khẩu phải dài từ 1 đến 72 byte UTF-8',
  })
  password: string;
}
