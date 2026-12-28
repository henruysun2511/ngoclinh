import {
  Controller,
  Post,
  Delete,
  UploadedFile,
  UseInterceptors,
  Query,
  HttpCode,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiConsumes,
  ApiBody,
  ApiResponse as SwaggerResponse,
} from '@nestjs/swagger';
import { memoryStorage } from 'multer';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { UserRole } from '../../../common/enums/user-role.enum';
import { ApiResponse } from '../../../common/response/api-response';
import { SwaggerDoc } from '../../../common/swagger/swagger-doc';
import { MAX_IMAGE_SIZE, MAX_VIDEO_SIZE } from '../constants/media.constant';
import { DeleteImageDto } from '../dto/request/delete-image.dto';
import { ImageDto } from '../dto/response/image.dto';
import { ImageFilePipe } from '../pipes/image-file.pipe';
import { VideoFilePipe } from '../pipes/video-file.pipe';
import { MediaService } from '../services/media.service';

@ApiTags('Media')
@Controller({ path: 'media', version: '1' })
export class MediaController {
  constructor(private readonly media: MediaService) {}

  @Post('upload')
  @Roles(UserRole.ADMIN, UserRole.TUTOR)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: MAX_IMAGE_SIZE, files: 1, fields: 0 },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'JPEG, PNG, WebP hoặc GIF, tối đa 5 MB',
        },
      },
    },
  })
  @SwaggerResponse({ status: 413, description: 'Ảnh vượt quá 5 MB' })
  @SwaggerDoc({
    summary: 'Tải ảnh lên Cloudinary',
    responseType: ImageDto,
    status: 201,
    bearerAuth: true,
  })
  async upload(
    @CurrentUser('id') userId: string,
    @UploadedFile(ImageFilePipe) file: Express.Multer.File,
  ) {
    return ApiResponse.success(
      await this.media.upload(userId, file),
      'Tải ảnh lên thành công',
      201,
    );
  }

  @Post('upload-video')
  @Roles(UserRole.ADMIN, UserRole.TUTOR)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: MAX_VIDEO_SIZE, files: 1, fields: 0 },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'MP4, WebM, MOV hoặc OGG, tối đa 50 MB',
        },
      },
    },
  })
  @SwaggerResponse({ status: 413, description: 'Video vượt quá 50 MB' })
  @SwaggerDoc({
    summary: 'Tải video lên Cloudinary',
    responseType: ImageDto,
    status: 201,
    bearerAuth: true,
  })
  async uploadVideo(
    @CurrentUser('id') userId: string,
    @UploadedFile(VideoFilePipe) file: Express.Multer.File,
  ) {
    return ApiResponse.success(
      await this.media.uploadVideo(userId, file),
      'Tải video lên thành công',
      201,
    );
  }

  @Delete()
  @HttpCode(204)
  @Roles(UserRole.ADMIN, UserRole.TUTOR)
  @SwaggerDoc({
    summary: 'Xóa ảnh của mình khỏi Cloudinary',
    description:
      'Truyền key nhận được từ API upload. Xóa lại ảnh đã xóa vẫn thành công.',
    status: 204,
    bearerAuth: true,
  })
  async delete(
    @CurrentUser('id') userId: string,
    @Query() dto: DeleteImageDto,
  ): Promise<void> {
    await this.media.delete(userId, dto);
  }
}
