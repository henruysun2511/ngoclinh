import { ApiProperty } from '@nestjs/swagger';
import { IsByteLength, IsString, MaxLength, MinLength } from 'class-validator';
import {
  MAX_PASSWORD_BYTES,
  MIN_PASSWORD_LENGTH,
} from '../../constants/auth.constant';

export class NewPasswordDto {
  @ApiProperty({
    example: 'New-example-password-2026',
    description: 'Mật khẩu mới có ít nhất 8 ký tự, tối đa 72 byte UTF-8',
    writeOnly: true,
  })
  @IsString({ message: 'Mật khẩu mới phải là chuỗi' })
  @MinLength(MIN_PASSWORD_LENGTH, {
    message: 'Mật khẩu phải có ít nhất 8 ký tự',
  })
  @IsByteLength(0, MAX_PASSWORD_BYTES, {
    message: 'Mật khẩu quá dài, vui lòng rút ngắn',
  })
  new_password: string;

  @ApiProperty({
    example: 'New-example-password-2026',
    description: 'Phải trùng mật khẩu mới',
    writeOnly: true,
  })
  @IsString({ message: 'Xác nhận mật khẩu phải là chuỗi' })
  @MaxLength(72, { message: 'Xác nhận mật khẩu tối đa 72 ký tự' })
  confirm_password: string;
}
