import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../../../common/decorators/public.decorator';
import { ApiResponse } from '../../../common/response/api-response';
import { SwaggerDoc } from '../../../common/swagger/swagger-doc';
import { TutorIntroService } from '../services/tutor-intro.service';

@ApiTags('Public Tutor Intro')
@Controller({ path: 'public/tutors', version: '1' })
export class PublicTutorIntroController {
  constructor(private readonly tutorIntro: TutorIntroService) {}

  @Public()
  @Get('default')
  @SwaggerDoc({ summary: 'Lấy trang giới thiệu gia sư mặc định cho trang chủ' })
  async getDefault() {
    return ApiResponse.success(
      await this.tutorIntro.getDefaultPublic(),
      'Lấy trang giới thiệu mặc định thành công',
    );
  }

  @Public()
  @Get(':slug')
  @SwaggerDoc({ summary: 'Lấy dữ liệu trang giới thiệu gia sư công khai theo slug' })
  async getBySlug(@Param('slug') slug: string) {
    return ApiResponse.success(
      await this.tutorIntro.getPublicBySlug(slug),
      'Lấy trang giới thiệu thành công',
    );
  }
}
