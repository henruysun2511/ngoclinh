import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';
import { UserVersionDto } from './user-version.dto';

export class UpdateUserStatusDto extends UserVersionDto {
  @ApiProperty({
    example: false,
    description:
      'Bật/tắt truy cập tài khoản; thay đổi sẽ thu hồi toàn bộ phiên',
  })
  @IsBoolean({ message: 'Trạng thái tài khoản phải là boolean' })
  is_active: boolean;
}
