import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { UserRole } from '../../../common/enums/user-role.enum';
import { ApiResponse } from '../../../common/response/api-response';
import { SwaggerDoc } from '../../../common/swagger/swagger-doc';
import {
  TutorContactQueryDto,
  UpdateTutorContactDto,
} from '../dto/tutor-contact.dto';
import { TutorContactsService } from '../services/tutor-contacts.service';

@ApiTags('Tutor Contacts')
@ApiBearerAuth()
@Roles(UserRole.TUTOR)
@Controller({ path: 'tutor-contacts', version: '1' })
export class TutorContactsController {
  constructor(private readonly contacts: TutorContactsService) {}

  @Get()
  @SwaggerDoc({ summary: 'Danh sách liên hệ tư vấn gửi tới gia sư' })
  async list(
    @CurrentUser('id') userId: string,
    @Query() query: TutorContactQueryDto,
  ) {
    return ApiResponse.success(
      await this.contacts.listMine(userId, query),
      'Lấy danh sách liên hệ thành công',
    );
  }

  @Patch(':id')
  @SwaggerDoc({
    summary: 'Cập nhật trạng thái hoặc ghi chú liên hệ',
    bodyType: UpdateTutorContactDto,
  })
  async update(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTutorContactDto,
  ) {
    return ApiResponse.success(
      await this.contacts.updateMine(userId, id, dto),
      'Đã cập nhật liên hệ',
    );
  }

  @Delete(':id')
  @SwaggerDoc({ summary: 'Xóa liên hệ tư vấn' })
  async remove(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return ApiResponse.success(
      await this.contacts.deleteMine(userId, id),
      'Đã xóa liên hệ',
    );
  }
}
