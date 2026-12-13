import { Body, Controller, Get, Patch } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { UserRole } from '../../../common/enums/user-role.enum';
import { ApiResponse } from '../../../common/response/api-response';
import { SwaggerDoc } from '../../../common/swagger/swagger-doc';
import { ProfileDto } from '../dto/response/profile.dto';
import { UpdateProfileDto } from '../dto/request/update-profile.dto';
import { UsersService } from '../services/users.service';

@ApiTags('Profile')
@Controller({ path: 'users/me', version: '1' })
export class ProfileController {
  constructor(private readonly users: UsersService) {}

  @Get()
  @Roles(UserRole.ADMIN, UserRole.TUTOR)
  @SwaggerDoc({
    summary: 'Xem hồ sơ cá nhân',
    responseType: ProfileDto,
    bearerAuth: true,
  })
  async getMe(@CurrentUser('id') userId: string) {
    return ApiResponse.success(
      await this.users.profile(userId),
      'Lấy hồ sơ thành công',
    );
  }

  @Patch()
  @Roles(UserRole.ADMIN, UserRole.TUTOR)
  @SwaggerDoc({
    summary: 'Cập nhật hồ sơ cá nhân',
    bodyType: UpdateProfileDto,
    responseType: ProfileDto,
    bearerAuth: true,
  })
  async updateMe(
    @CurrentUser('id') userId: string,
    @Body() dto: UpdateProfileDto,
  ) {
    return ApiResponse.success(
      await this.users.updateProfile(userId, dto),
      'Cập nhật hồ sơ thành công',
    );
  }
}
