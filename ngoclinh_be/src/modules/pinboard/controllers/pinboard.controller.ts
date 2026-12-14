import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { UserRole } from '../../../common/enums/user-role.enum';
import { ApiResponse } from '../../../common/response/api-response';
import { SwaggerDoc } from '../../../common/swagger/swagger-doc';
import {
  CreatePinboardDto,
  RenamePinboardDto,
  SavePinboardDto,
} from '../dto/pinboard.dto';
import { PinboardService } from '../services/pinboard.service';
@ApiTags('Pinboard')
@ApiBearerAuth()
@Roles(UserRole.TUTOR, UserRole.ADMIN)
@Controller({ path: 'pinboard', version: '1' })
export class PinboardController {
  constructor(private readonly pinboard: PinboardService) {}
  @Get()
  @SwaggerDoc({ summary: 'Đọc bảng ghi chú của tài khoản hiện tại' })
  async get(
    @CurrentUser('id') userId: string,
    @Query('board_id') boardId?: string,
  ) {
    return ApiResponse.success(
      await this.pinboard.get(userId, boardId),
      'Lấy bảng ghi chú thành công',
    );
  }
  @Get('boards')
  @SwaggerDoc({ summary: 'Danh sách các bảng ghi chú của tài khoản hiện tại' })
  async listBoards(@CurrentUser('id') userId: string) {
    return ApiResponse.success(
      await this.pinboard.listBoards(userId),
      'Lấy danh sách bảng thành công',
    );
  }
  @Post('boards')
  @SwaggerDoc({ summary: 'Tạo bảng ghi chú mới' })
  async createBoard(
    @CurrentUser('id') userId: string,
    @Body() dto: CreatePinboardDto,
  ) {
    return ApiResponse.success(
      await this.pinboard.createBoard(userId, dto),
      'Đã tạo bảng ghi chú mới',
    );
  }
  @Patch('boards/:id')
  @SwaggerDoc({ summary: 'Đổi tên bảng ghi chú' })
  async renameBoard(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RenamePinboardDto,
  ) {
    return ApiResponse.success(
      await this.pinboard.renameBoard(userId, id, dto),
      'Đã đổi tên bảng ghi chú',
    );
  }
  @Delete('boards/:id')
  @SwaggerDoc({ summary: 'Xóa bảng ghi chú' })
  async deleteBoard(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return ApiResponse.success(
      await this.pinboard.deleteBoard(userId, id),
      'Đã xóa bảng ghi chú',
    );
  }
  @Roles(UserRole.TUTOR)
  @Get('context')
  @SwaggerDoc({
    summary: 'Lấy dữ liệu học sinh, buổi học, công nợ, công việc cho thẻ thông minh',
  })
  async context(@CurrentUser('id') userId: string) {
    return ApiResponse.success(
      await this.pinboard.getContext(userId),
      'Lấy dữ liệu liên kết thành công',
    );
  }
  @Put()
  @SwaggerDoc({ summary: 'Tự lưu nội dung và bố cục, kiểm tra phiên bản' })
  async save(@CurrentUser('id') userId: string, @Body() dto: SavePinboardDto) {
    return ApiResponse.success(
      await this.pinboard.save(userId, dto),
      'Đã lưu bảng ghi chú',
    );
  }
  @Post('images')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 5 * 1024 * 1024, files: 1 },
    }),
  )
  async upload(
    @CurrentUser('id') userId: string,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return ApiResponse.success(
      await this.pinboard.upload(userId, file),
      'Đã tải ảnh lên',
    );
  }
  @Post('audio')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 15 * 1024 * 1024, files: 1 },
    }),
  )
  async uploadAudio(
    @CurrentUser('id') userId: string,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return ApiResponse.success(
      await this.pinboard.uploadAudio(userId, file),
      'Đã tải file nhạc lên',
    );
  }
  @Delete('images/:id')
  @SwaggerDoc({ summary: 'Xóa ảnh Polaroid khỏi Cloudinary và hệ thống' })
  async deleteImage(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return ApiResponse.success(
      await this.pinboard.deleteImage(userId, id),
      'Đã xóa ảnh Polaroid',
    );
  }
}
