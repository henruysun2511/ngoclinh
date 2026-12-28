import { Body, Controller, Get, Put, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { UserRole } from '../../../common/enums/user-role.enum';
import { ApiResponse } from '../../../common/response/api-response';
import { SwaggerDoc } from '../../../common/swagger/swagger-doc';
import { SaveTutorIntroDto } from '../dto/tutor-intro.dto';
import { TutorIntroService } from '../services/tutor-intro.service';

@ApiTags('Tutor Intro')
@ApiBearerAuth()
@Roles(UserRole.TUTOR)
@Controller({ path: 'tutor-intro', version: '1' })
export class TutorIntroController {
  constructor(private readonly tutorIntro: TutorIntroService) {}

  @Get('me')
  @SwaggerDoc({ summary: 'Lấy cấu hình trang giới thiệu của gia sư hiện tại' })
  async getMine(@CurrentUser('id') userId: string) {
    return ApiResponse.success(
      await this.tutorIntro.getMine(userId),
      'Lấy trang giới thiệu thành công',
    );
  }

  @Put('me')
  @SwaggerDoc({
    summary: 'Lưu nội dung trang giới thiệu của gia sư hiện tại',
    bodyType: SaveTutorIntroDto,
  })
  async saveMine(
    @CurrentUser('id') userId: string,
    @Body() dto: SaveTutorIntroDto,
  ) {
    return ApiResponse.success(
      await this.tutorIntro.saveMine(userId, dto),
      'Đã lưu trang giới thiệu',
    );
  }

  @Get('check-slug')
  @SwaggerDoc({ summary: 'Kiểm tra đường dẫn public của trang giới thiệu' })
  async checkSlug(
    @CurrentUser('id') userId: string,
    @Query('slug') slug = '',
  ) {
    return ApiResponse.success(
      await this.tutorIntro.checkSlug(userId, slug),
      'Đã kiểm tra đường dẫn',
    );
  }
}
