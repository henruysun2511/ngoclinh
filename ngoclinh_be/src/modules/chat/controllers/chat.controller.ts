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
import { ApiResponse } from '../../../common/response/api-response';
import { StorageService } from '../../../infrastructures/storage/storage.service';
import { UserRole } from '../../../common/enums/user-role.enum';
import { ChatMessagesQueryDto, SendChatMessageDto } from '../dto/chat.dto';
import { ChatGateway } from '../gateways/chat.gateway';
import { ChatService, type ChatUserContext } from '../services/chat.service';

const ALLOWED_ATTACHMENT_MIME = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
]);

@ApiTags('Chat')
@ApiBearerAuth()
@Controller('chat')
export class ChatController {
  constructor(
    private readonly chatService: ChatService,
    private readonly chatGateway: ChatGateway,
    private readonly storageService: StorageService,
  ) {}

  private toContext(user: {
    id: string;
    role: UserRole;
    full_name?: string;
  }): ChatUserContext {
    return {
      id: user.id,
      role: user.role,
      full_name: user.full_name ?? '',
    };
  }

  @Get('contacts')
  async listContacts(
    @CurrentUser() user: { id: string; role: UserRole; full_name?: string },
  ) {
    const data = await this.chatService.listContacts(
      this.toContext(user),
      this.chatGateway.getOnlineUserIds(),
    );
    return ApiResponse.success(data, 'Lấy danh sách liên hệ thành công');
  }

  @Get('unread-count')
  async getUnreadCount(
    @CurrentUser() user: { id: string; role: UserRole },
  ) {
    const data = await this.chatService.getTotalUnreadCount(user.id, user.role);
    return ApiResponse.success(data, 'Lấy số tin nhắn chưa đọc thành công');
  }

  @Get('conversations/:peerId/messages')
  async listMessages(
    @CurrentUser() user: { id: string; role: UserRole; full_name?: string },
    @Param('peerId', new ParseUUIDPipe()) peerId: string,
    @Query() query: ChatMessagesQueryDto,
  ) {
    const data = await this.chatService.listMessages(
      this.toContext(user),
      peerId,
      query,
    );
    return ApiResponse.success(data, 'Lấy lịch sử tin nhắn thành công');
  }

  @Post('conversations/:peerId/messages')
  async sendMessage(
    @CurrentUser() user: { id: string; role: UserRole; full_name?: string },
    @Param('peerId', new ParseUUIDPipe()) peerId: string,
    @Body() dto: SendChatMessageDto,
  ) {
    const result = await this.chatService.sendMessage(
      this.toContext(user),
      peerId,
      dto,
    );
    this.chatGateway.emitMessage(user.id, peerId, result);
    return ApiResponse.success(result, 'Gửi tin nhắn thành công');
  }

  @Patch('conversations/:peerId/read')
  async markRead(
    @CurrentUser() user: { id: string; role: UserRole; full_name?: string },
    @Param('peerId', new ParseUUIDPipe()) peerId: string,
  ) {
    const res = await this.chatService.markRead(this.toContext(user), peerId);
    this.chatGateway.emitReadReceipt(user.id, peerId, {
      conversation_id: res.conversation_id,
      reader_id: user.id,
      peer_id: peerId,
      read_at: res.read_at,
    });
    return ApiResponse.success(res, 'Đã đánh dấu đã đọc');
  }

  @Post('attachments')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  async uploadAttachment(
    @CurrentUser('id') userId: string,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('Vui lòng chọn ảnh đính kèm');
    }
    if (!ALLOWED_ATTACHMENT_MIME.has(file.mimetype)) {
      throw new BadRequestException(
        'Chỉ hỗ trợ tệp ảnh (PNG, JPG, WebP, GIF) tối đa 5 MB',
      );
    }

    const uploaded = await this.storageService.uploadChatAttachment(file, userId);
    return ApiResponse.success(
      {
        url: uploaded.url,
        key: uploaded.key,
        name: uploaded.originalName,
        mime: uploaded.mimeType,
        size: uploaded.size,
      },
      'Tải ảnh đính kèm thành công',
    );
  }

  @Delete('attachments')
  async deleteAttachment(
    @CurrentUser('id') userId: string,
    @Query('key') key?: string,
  ) {
    if (!key?.trim()) {
      throw new BadRequestException('Thiếu khóa ảnh cần xóa');
    }
    const prefix = `ngoclinh/chat/${userId}/`;
    if (!key.startsWith(prefix)) {
      throw new ForbiddenException('Không có quyền xóa ảnh này');
    }
    await this.storageService.deleteImage(key);
    return ApiResponse.success({ deleted: true }, 'Đã xóa ảnh khỏi Cloudinary');
  }
}
