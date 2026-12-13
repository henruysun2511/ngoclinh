import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsEnum, ValidateIf } from 'class-validator';
import { BaseQueryDto } from '../../../../common/dto/base-query.dto';
import { UserRole } from '../../../../common/enums/user-role.enum';
import { UserSortBy } from '../../constants/users.constant';

export class UserQueryDto extends BaseQueryDto {
  @ApiPropertyOptional({
    enum: UserRole,
    example: UserRole.TUTOR,
    description: 'Lọc vai trò tài khoản',
  })
  @ValidateIf((_object, value) => value !== undefined)
  @IsEnum(UserRole, { message: 'Vai trò phải là admin hoặc tutor' })
  role?: UserRole;

  @ApiPropertyOptional({
    example: false,
    description: 'Lọc tài khoản hoạt động hoặc bị khóa',
  })
  @ValidateIf((_object, value) => value !== undefined)
  @Transform(({ value }) =>
    value === 'true' ? true : value === 'false' ? false : value,
  )
  @IsBoolean({ message: 'Trạng thái tài khoản phải là true hoặc false' })
  is_active?: boolean;

  @ApiPropertyOptional({
    enum: UserSortBy,
    example: UserSortBy.CREATED_AT,
    default: UserSortBy.CREATED_AT,
    description: 'Trường sắp xếp được phép',
  })
  @IsEnum(UserSortBy, { message: 'Trường sắp xếp tài khoản không hợp lệ' })
  sort_by: UserSortBy = UserSortBy.CREATED_AT;
}
