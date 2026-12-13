import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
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
import { StorageService } from '../../../infrastructures/storage/storage.service';
import { ChatGateway } from '../../chat/gateways/chat.gateway';
import {
  CreateBroadcastDto,
  ToggleBroadcastStatusDto,
} from '../dto/broadcast.dto';
import { BroadcastsService } from '../services/broadcasts.service';

const ALLOWED_IMAGE_MIME = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
]);

@ApiTags('Broadcasts')
@ApiBearerAuth()
@Controller('broadcasts')
export class BroadcastsController {
  constructor(
    private readonly broadcastsService: BroadcastsService,
    private readonly chatGateway: ChatGateway,
    private readonly storageService: StorageService,
  ) {}

  @Get('tutors')
  @Roles(UserRole.ADMIN)
  async listTutors() {
    const data = await this.broadcastsService.listTargetTutors();
    return ApiResponse.success(data, 'Lấy danh sách gia sư thành công');
  }

  @Get()
  @Roles(UserRole.ADMIN)
  async listHistory(
    @Query('display_style') displayStyle?: 'POPUP' | 'MINI_MARQUEE',
  ) {
    const data = await this.broadcastsService.listHistory(displayStyle);
    return ApiResponse.success(data, 'Lấy lịch sử thông điệp thành công');
  }

  @Post()
  @Roles(UserRole.ADMIN)
  async createBroadcast(
    @CurrentUser('id') adminId: string,
    @Body() dto: CreateBroadcastDto,
  ) {
    const { broadcast, recipient_user_ids } =
      await this.broadcastsService.createBroadcast(adminId, dto);

    this.chatGateway.emitBroadcastEvent(
      recipient_user_ids,
      'broadcast:new',
      broadcast,
    );

    return ApiResponse.success(broadcast, 'Đã gửi thông điệp');
  }

  @Patch(':id/status')
  @Roles(UserRole.ADMIN)
  async toggleStatus(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: ToggleBroadcastStatusDto,
  ) {
    const { broadcast, recipient_user_ids } =
      await this.broadcastsService.toggleActive(id, dto.is_active);

    this.chatGateway.emitBroadcastEvent(
      recipient_user_ids,
      'broadcast:updated',
      broadcast,
    );

    return ApiResponse.success(
      broadcast,
      dto.is_active ? 'Đã bật lại thông điệp' : 'Đã thu hồi thông điệp',
    );
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN)
  async updateAndResend(
    @CurrentUser('id') adminId: string,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: CreateBroadcastDto,
  ) {
    const { broadcast, recipient_user_ids } =
      await this.broadcastsService.updateAndResend(id, adminId, dto);

    this.chatGateway.emitBroadcastEvent(
      recipient_user_ids,
      'broadcast:new',
      broadcast,
    );

    return ApiResponse.success(broadcast, 'Đã cập nhật và gửi lại thông điệp');
  }

  @Post('image')
  @Roles(UserRole.ADMIN)
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  async uploadImage(
    @CurrentUser('id') userId: string,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('Vui lòng chọn ảnh');
    }
    if (!ALLOWED_IMAGE_MIME.has(file.mimetype)) {
      throw new BadRequestException(
        'Chỉ hỗ trợ ảnh (PNG, JPG, WebP, GIF) tối đa 5 MB',
      );
    }
    const uploaded = await this.storageService.uploadImage(file, userId);
    return ApiResponse.success(
      { url: uploaded.url, key: uploaded.key },
      'Tải ảnh thông điệp thành công',
    );
  }

  @Delete('image')
  @Roles(UserRole.ADMIN)
  async deleteImage(
    @CurrentUser('id') userId: string,
    @Query('key') key?: string,
  ) {
    if (!key?.trim()) {
      throw new BadRequestException('Thiếu khóa ảnh cần xóa');
    }
    const prefix = `ngoclinh/images/${userId}/`;
    if (!key.startsWith(prefix)) {
      throw new ForbiddenException('Không có quyền xóa ảnh này');
    }
    await this.storageService.deleteImage(key);
    return ApiResponse.success({ deleted: true }, 'Đã xóa ảnh khỏi Cloudinary');
  }

  @Get('active')
  async listActiveForUser(@CurrentUser('id') userId: string) {
    const data = await this.broadcastsService.listActiveForUser(userId);
    return ApiResponse.success(data, 'Lấy thông điệp hiện hành thành công');
  }

  @Post(':id/ack')
  async acknowledge(
    @CurrentUser('id') userId: string,
    @Param('id', new ParseUUIDPipe()) id: string,
  ) {
    const data = await this.broadcastsService.acknowledge(id, userId);
    return ApiResponse.success(data, 'Đã xác nhận thông điệp');
  }
}
