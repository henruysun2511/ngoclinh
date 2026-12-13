import {
  Body,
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
import {
  AdjustLessonStatusDto,
  ConfirmLessonDto,
  PendingConfirmationQueryDto,
  PreviewLessonFeeDto,
  PreviewStatusAdjustmentDto,
  UpdateLessonFeeDto,
  UpdateLessonNotesDto,
} from '../dto/request/sessions.dto';
import { SessionsService } from '../services/sessions.service';

@ApiTags('Sessions')
@ApiBearerAuth()
@Roles(UserRole.TUTOR, UserRole.ADMIN)
@Controller({ version: '1' })
export class SessionsController {
  constructor(private readonly sessionsService: SessionsService) {}

  @Get('sessions/pending-confirmation')
  @SwaggerDoc({
    summary: 'Lấy danh sách buổi học đã qua giờ nhưng chưa xác nhận',
  })
  async listPendingConfirmation(
    @CurrentUser('id') userId: string,
    @Query() query: PendingConfirmationQueryDto,
  ) {
    const data = await this.sessionsService.listPendingConfirmation(
      userId,
      query,
    );
    return ApiResponse.success(
      data,
      'Lấy danh sách buổi cần xác nhận thành công',
    );
  }

  @Post('lessons/:id/confirm')
  @SwaggerDoc({
    summary: 'Xác nhận buổi học đã dạy hoặc nghỉ học',
  })
  async confirmLesson(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ConfirmLessonDto,
  ) {
    const data = await this.sessionsService.confirmLesson(userId, id, dto);
    return ApiResponse.success(data, 'Xác nhận buổi học thành công');
  }

  @Post('lessons/:id/status/preview')
  @SwaggerDoc({
    summary: 'Xem trước tác động khi điều chỉnh trạng thái buổi học',
  })
  async previewStatusAdjustment(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: PreviewStatusAdjustmentDto,
  ) {
    const data = await this.sessionsService.previewStatusAdjustment(
      userId,
      id,
      dto,
    );
    return ApiResponse.success(data, 'Xem trước điều chỉnh trạng thái thành công');
  }

  @Post('lessons/:id/status-adjustments')
  @SwaggerDoc({
    summary: 'Điều chỉnh trạng thái buổi học đã xác nhận',
  })
  async adjustLessonStatus(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AdjustLessonStatusDto,
  ) {
    const data = await this.sessionsService.adjustLessonStatus(
      userId,
      id,
      dto,
    );
    return ApiResponse.success(data, 'Điều chỉnh trạng thái buổi học thành công');
  }

  @Patch('lessons/:id/notes')
  @SwaggerDoc({
    summary: 'Lưu hoặc xóa ghi chú buổi học',
  })
  async updateLessonNotes(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateLessonNotesDto,
  ) {
    const data = await this.sessionsService.updateLessonNotes(userId, id, dto);
    return ApiResponse.success(data, 'Cập nhật ghi chú buổi học thành công');
  }

  @Post('lessons/:id/fee/preview')
  @SwaggerDoc({
    summary: 'Xem trước tác động khi điều chỉnh học phí buổi học',
  })
  async previewLessonFee(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: PreviewLessonFeeDto,
  ) {
    const data = await this.sessionsService.previewLessonFee(userId, id, dto);
    return ApiResponse.success(data, 'Xem trước điều chỉnh học phí thành công');
  }

  @Patch('lessons/:id/fee')
  @SwaggerDoc({
    summary: 'Điều chỉnh học phí riêng của buổi học',
  })
  async updateLessonFee(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateLessonFeeDto,
  ) {
    const data = await this.sessionsService.updateLessonFee(userId, id, dto);
    return ApiResponse.success(data, 'Điều chỉnh học phí buổi học thành công');
  }
}
