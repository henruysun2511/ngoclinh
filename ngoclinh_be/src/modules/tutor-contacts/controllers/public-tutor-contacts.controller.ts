import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../../../common/decorators/public.decorator';
import { ApiResponse } from '../../../common/response/api-response';
import { SwaggerDoc } from '../../../common/swagger/swagger-doc';
import { CreateTutorContactDto } from '../dto/tutor-contact.dto';
import { TutorContactsService } from '../services/tutor-contacts.service';

@ApiTags('Public Tutor Contacts')
@Controller({ path: 'public/tutor-contacts', version: '1' })
export class PublicTutorContactsController {
  constructor(private readonly contacts: TutorContactsService) {}

  @Public()
  @Post()
  @SwaggerDoc({
    summary: 'Gửi yêu cầu tư vấn học tập từ trang giới thiệu gia sư',
    bodyType: CreateTutorContactDto,
    status: 201,
  })
  async submit(@Body() dto: CreateTutorContactDto) {
    return ApiResponse.success(
      await this.contacts.submitPublic(dto),
      'Đã gửi lời nhắn tư vấn thành công',
      201,
    );
  }
}
