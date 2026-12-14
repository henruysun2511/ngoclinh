import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { UserRole } from '../../../common/enums/user-role.enum';
import { ApiResponse } from '../../../common/response/api-response';
import { SwaggerDoc } from '../../../common/swagger/swagger-doc';
import { UserQueryDto } from '../dto/request/user-query.dto';
import { UserAdminDto, UserListDto } from '../dto/response/user-admin.dto';
import { CreateUserDto } from '../dto/request/create-user.dto';
import { UpdateUserCredentialsDto } from '../dto/request/update-user-credentials.dto';
import { UpdateUserRoleDto } from '../dto/request/update-user-role.dto';
import { UpdateUserStatusDto } from '../dto/request/update-user-status.dto';
import { UsersService } from '../services/users.service';

@ApiTags('Users (Admin)')
@Controller({ path: 'admin/users', version: '1' })
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get()
  @Roles(UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Danh sách tài khoản, lọc role/trạng thái và phân trang',
    responseType: UserListDto,
    bearerAuth: true,
  })
  async findAll(@Query() query: UserQueryDto) {
    return ApiResponse.success(
      await this.users.findAll(query),
      'Lấy danh sách tài khoản thành công',
    );
  }

  @Get(':id')
  @Roles(UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Chi tiết tài khoản',
    responseType: UserAdminDto,
    bearerAuth: true,
  })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return ApiResponse.success(
      await this.users.findOne(id),
      'Lấy tài khoản thành công',
    );
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Cấp tài khoản admin hoặc tutor',
    bodyType: CreateUserDto,
    responseType: UserAdminDto,
    status: 201,
    bearerAuth: true,
  })
  async create(@CurrentUser('id') actorId: string, @Body() dto: CreateUserDto) {
    return ApiResponse.success(
      await this.users.create(actorId, dto),
      'Tạo tài khoản thành công',
      HttpStatus.CREATED,
    );
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Cập nhật email đăng nhập / username của tài khoản',
    bodyType: UpdateUserCredentialsDto,
    responseType: UserAdminDto,
    bearerAuth: true,
  })
  async updateCredentials(
    @CurrentUser('id') actorId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateUserCredentialsDto,
  ) {
    return ApiResponse.success(
      await this.users.updateCredentials(actorId, id, dto),
      'Cập nhật thông tin đăng nhập thành công',
    );
  }

  @Patch(':id/role')
  @Roles(UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Đổi role và thu hồi phiên',
    bodyType: UpdateUserRoleDto,
    responseType: UserAdminDto,
    bearerAuth: true,
  })
  async changeRole(
    @CurrentUser('id') actorId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateUserRoleDto,
  ) {
    return ApiResponse.success(
      await this.users.changeRole(actorId, id, dto),
      'Cập nhật vai trò thành công',
    );
  }

  @Patch(':id/status')
  @Roles(UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Khóa/mở tài khoản và thu hồi phiên',
    bodyType: UpdateUserStatusDto,
    responseType: UserAdminDto,
    bearerAuth: true,
  })
  async changeStatus(
    @CurrentUser('id') actorId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateUserStatusDto,
  ) {
    return ApiResponse.success(
      await this.users.changeStatus(actorId, id, dto),
      'Cập nhật trạng thái tài khoản thành công',
    );
  }
}
