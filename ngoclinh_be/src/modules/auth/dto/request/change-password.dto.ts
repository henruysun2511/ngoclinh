import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsByteLength } from 'class-validator';
import { NewPasswordDto } from './new-password.dto';

export class ChangePasswordDto extends NewPasswordDto {
  @ApiProperty({
    example: 'Example-password-2026',
    description: 'Mật khẩu hiện tại, giữ nguyên khoảng trắng',
    writeOnly: true,
  })
  @IsString({ message: 'Mật khẩu hiện tại phải là chuỗi' })
  @IsByteLength(1, 72, {
    message: 'Mật khẩu hiện tại phải dài từ 1 đến 72 byte UTF-8',
  })
  current_password: string;
}
