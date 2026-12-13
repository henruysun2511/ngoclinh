import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, MaxLength } from 'class-validator';
import { normalizeEmail } from '../../../../common/utils/string.util';

export class ForgotPasswordDto {
  @ApiProperty({
    example: 'teacher@example.com',
    description: 'Gửi hướng dẫn khôi phục đến email đăng nhập',
  })
  @Transform(normalizeEmail)
  @IsEmail({}, { message: 'Email đăng nhập không hợp lệ' })
  @MaxLength(254, { message: 'Email đăng nhập tối đa 254 ký tự' })
  login_email: string;
}
