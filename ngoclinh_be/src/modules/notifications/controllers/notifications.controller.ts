import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { UserRole } from '../../../common/enums/user-role.enum';
import { ApiResponse } from '../../../common/response/api-response';
import { SwaggerDoc } from '../../../common/swagger/swagger-doc';
import { NotificationQueryDto } from '../dto/request/notifications.dto';
import { NotificationsService } from '../services/notifications.service';

@ApiTags('Notifications')
@ApiBearerAuth()
@Roles(UserRole.TUTOR, UserRole.ADMIN)
@Controller({ version: '1' })
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get('notifications')
  @SwaggerDoc({ summary: 'Danh sách thông báo của gia sư' })
  async listNotifications(
    @CurrentUser('id') userId: string,
    @Query() query: NotificationQueryDto,
  ) {
    const data = await this.notificationsService.listNotifications(
      userId,
      query,
    );
    return ApiResponse.success(data, 'Lấy danh sách thông báo thành công');
  }

  @Get('notifications/unread-count')
  @SwaggerDoc({ summary: 'Đếm số thông báo chưa đọc' })
  async getUnreadCount(@CurrentUser('id') userId: string) {
    const data = await this.notificationsService.getUnreadCount(userId);
    return ApiResponse.success(data, 'Lấy số thông báo chưa đọc thành công');
  }

  @Post('notifications/sync')
  @SwaggerDoc({ summary: 'Kiểm tra và tạo nhắc nhở mới ngay lập tức' })
  async syncReminders(@CurrentUser('id') userId: string) {
    const data = await this.notificationsService.syncRemindersForUser(userId);
    return ApiResponse.success(data, 'Đã kiểm tra nhắc nhở');
  }

  @Post('notifications/read-all')
  @SwaggerDoc({ summary: 'Đánh dấu tất cả thông báo đã đọc' })
  async markAllAsRead(@CurrentUser('id') userId: string) {
    const data = await this.notificationsService.markAllAsRead(userId);
    return ApiResponse.success(data, 'Đã đánh dấu đọc tất cả thông báo');
  }

  @Get('notifications/:id')
  @SwaggerDoc({ summary: 'Chi tiết thông báo' })
  async getNotificationDetail(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    const data = await this.notificationsService.getNotificationDetail(
      userId,
      id,
    );
    return ApiResponse.success(data, 'Lấy chi tiết thông báo thành công');
  }

  @Patch('notifications/:id/read')
  @SwaggerDoc({ summary: 'Đánh dấu thông báo đã đọc' })
  async markAsRead(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    const data = await this.notificationsService.markAsRead(userId, id);
    return ApiResponse.success(data, 'Đã đánh dấu đã đọc');
  }
}
