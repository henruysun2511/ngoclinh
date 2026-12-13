import { ApiProperty } from '@nestjs/swagger';
import { ProfileDto } from './profile.dto';
import { PaginatedResponse } from '../../../../common/response/paginated-response';

export class UserAdminDto extends ProfileDto {
  @ApiProperty({ example: true, description: 'Tài khoản được phép truy cập' })
  is_active: boolean;
}

export class UserListDto extends PaginatedResponse<UserAdminDto> {
  @ApiProperty({
    type: [UserAdminDto],
    example: [],
    description:
      'Tài khoản trong trang hiện tại, không chứa mật khẩu hoặc token',
  })
  items: UserAdminDto[];
}
