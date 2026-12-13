import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsString, Matches } from 'class-validator';
import { normalizeEmail } from '../../../../common/utils/string.util';
import { NewPasswordDto } from './new-password.dto';

export class ResetPasswordDto extends NewPasswordDto {
  @ApiProperty({
    example: 'tutor@ngoclinh.vn',
    description: 'Email đăng nhập nhận mã OTP',
  })
  @Transform(normalizeEmail)
  @IsEmail({}, { message: 'Email không hợp lệ' })
  login_email: string;

  @ApiProperty({
    example: '482910',
    description: 'Mã OTP 6 chữ số được gửi qua email',
    writeOnly: true,
  })
  @IsString({ message: 'Mã OTP phải là chuỗi' })
  @Matches(/^\d{6}$/, {
    message: 'Mã OTP gồm đúng 6 chữ số',
  })
  otp: string;
}
