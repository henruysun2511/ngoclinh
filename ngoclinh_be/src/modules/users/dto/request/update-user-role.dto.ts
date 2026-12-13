import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { UserRole } from '../../../../common/enums/user-role.enum';
import { UserVersionDto } from './user-version.dto';

export class UpdateUserRoleDto extends UserVersionDto {
  @ApiProperty({
    enum: UserRole,
    example: UserRole.TUTOR,
    description: 'Vai trò mới, thay đổi sẽ thu hồi toàn bộ phiên của tài khoản',
  })
  @IsEnum(UserRole, { message: 'Vai trò phải là admin hoặc tutor' })
  role: UserRole;
}
