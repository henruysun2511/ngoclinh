import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseBoolPipe,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { BaseQueryDto } from '../../../common/dto/base-query.dto';
import { UserRole } from '../../../common/enums/user-role.enum';
import { ApiResponse } from '../../../common/response/api-response';
import { SwaggerDoc } from '../../../common/swagger/swagger-doc';
import {
  CancelLessonDto,
  CheckConflictDto,
  CreateManualLessonDto,
  CreateRecurringScheduleDto,
  GenerateLessonsDto,
  GenerationAttemptQueryDto,
  LessonQueryDto,
  RescheduleLessonDto,
  UpdateLessonDto,
  UpdateRecurringVersionDto,
} from '../dto/request/schedule.dto';
import { ScheduleService } from '../services/schedule.service';

@ApiTags('Schedule (SCH)')
@Controller({ version: '1' })
export class ScheduleController {
  constructor(private readonly schedule: ScheduleService) {}

  @Post('schedule-conflicts/check')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Kiểm tra xung đột lịch dạy',
    bodyType: CheckConflictDto,
    bearerAuth: true,
  })
  async checkConflicts(
    @CurrentUser('id') userId: string,
    @Body() dto: CheckConflictDto,
  ) {
    return ApiResponse.success(
      await this.schedule.checkConflicts(userId, dto),
      'Kiểm tra xung đột lịch thành công',
    );
  }

  @Get('lessons')
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Lấy danh sách buổi học theo khoảng thời gian',
    bearerAuth: true,
  })
  async findLessons(
    @CurrentUser('id') userId: string,
    @Query() query: LessonQueryDto,
  ) {
    return ApiResponse.success(
      await this.schedule.findLessons(userId, query),
      'Lấy lịch dạy thành công',
    );
  }

  @Post('lessons')
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Tạo buổi học phát sinh',
    bodyType: CreateManualLessonDto,
    status: 201,
    bearerAuth: true,
  })
  async createManualLesson(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateManualLessonDto,
  ) {
    return ApiResponse.success(
      await this.schedule.createManualLesson(userId, dto),
      'Tạo buổi học thành công',
      HttpStatus.CREATED,
    );
  }

  @Get('lessons/:id')
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Xem chi tiết buổi học',
    bearerAuth: true,
  })
  async findLessonById(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return ApiResponse.success(
      await this.schedule.findLessonById(userId, id),
      'Lấy chi tiết buổi học thành công',
    );
  }

  @Get('lessons/:id/history')
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Xem lịch sử thay đổi của buổi học',
    bearerAuth: true,
  })
  async getLessonHistory(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Query() query: BaseQueryDto,
  ) {
    return ApiResponse.success(
      await this.schedule.getLessonHistory(userId, id, query),
      'Lấy lịch sử buổi học thành công',
    );
  }

  @Patch('lessons/:id')
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Cập nhật ghi chú buổi học',
    bodyType: UpdateLessonDto,
    bearerAuth: true,
  })
  async updateLesson(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateLessonDto,
  ) {
    return ApiResponse.success(
      await this.schedule.updateLesson(userId, id, dto),
      'Cập nhật buổi học thành công',
    );
  }

  @Post('lessons/:id/reschedule')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Chuyển lịch buổi học',
    bodyType: RescheduleLessonDto,
    bearerAuth: true,
  })
  async rescheduleLesson(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RescheduleLessonDto,
  ) {
    return ApiResponse.success(
      await this.schedule.rescheduleLesson(userId, id, dto),
      'Chuyển lịch buổi học thành công',
    );
  }

  @Post('lessons/:id/cancel')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Hủy buổi học',
    bodyType: CancelLessonDto,
    bearerAuth: true,
  })
  async cancelLesson(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CancelLessonDto,
  ) {
    return ApiResponse.success(
      await this.schedule.cancelLesson(userId, id, dto),
      'Hủy buổi học thành công',
    );
  }

  @Get('recurring-schedules')
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Xem tất cả khung lịch cố định của giáo viên',
    bearerAuth: true,
  })
  async getAllRecurringSchedules(
    @CurrentUser('id') userId: string,
    @Query('include_history', new ParseBoolPipe({ optional: true }))
    includeHistory?: boolean,
  ) {
    return ApiResponse.success(
      await this.schedule.getAllRecurringSchedules(userId, !!includeHistory),
      'Lấy danh sách lịch cố định thành công',
    );
  }

  @Get('students/:studentId/recurring-schedules')
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Xem khung lịch cố định của học sinh',
    bearerAuth: true,
  })
  async getStudentRecurringSchedules(
    @CurrentUser('id') userId: string,
    @Param('studentId', ParseUUIDPipe) studentId: string,
    @Query('include_history', new ParseBoolPipe({ optional: true }))
    includeHistory?: boolean,
  ) {
    return ApiResponse.success(
      await this.schedule.getStudentRecurringSchedules(
        userId,
        studentId,
        !!includeHistory,
      ),
      'Lấy lịch cố định học sinh thành công',
    );
  }

  @Post('students/:studentId/recurring-schedules')
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Tạo khung lịch cố định cho học sinh',
    bodyType: CreateRecurringScheduleDto,
    status: 201,
    bearerAuth: true,
  })
  async createRecurringSchedules(
    @CurrentUser('id') userId: string,
    @Param('studentId', ParseUUIDPipe) studentId: string,
    @Body() dto: CreateRecurringScheduleDto,
  ) {
    return ApiResponse.success(
      await this.schedule.createRecurringSchedules(userId, studentId, dto),
      'Tạo lịch cố định thành công',
      HttpStatus.CREATED,
    );
  }

  @Post('recurring-schedules/:id/versions')
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Cập nhật / đóng hiệu lực khung lịch cố định',
    bodyType: UpdateRecurringVersionDto,
    status: 201,
    bearerAuth: true,
  })
  async updateRecurringVersion(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateRecurringVersionDto,
  ) {
    return ApiResponse.success(
      await this.schedule.updateRecurringVersion(userId, id, dto),
      'Cập nhật lịch cố định thành công',
      HttpStatus.CREATED,
    );
  }

  @Post('recurring-schedules/generate/preview')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Xem trước danh sách buổi học sẽ được sinh từ lịch cố định',
    bodyType: GenerateLessonsDto,
    bearerAuth: true,
  })
  async previewGenerateLessons(
    @CurrentUser('id') userId: string,
    @Body() dto: GenerateLessonsDto,
  ) {
    return ApiResponse.success(
      await this.schedule.previewGenerateLessons(userId, dto),
      'Xem trước sinh buổi học thành công',
    );
  }

  @Post('recurring-schedules/generate')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Sinh buổi học tự động từ lịch cố định',
    bodyType: GenerateLessonsDto,
    bearerAuth: true,
  })
  async generateLessons(
    @CurrentUser('id') userId: string,
    @Body() dto: GenerateLessonsDto,
  ) {
    return ApiResponse.success(
      await this.schedule.generateLessons(userId, dto),
      'Sinh buổi học theo lịch mẫu thành công',
    );
  }

  @Get('schedule-generation-attempts')
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Xem lịch sử sinh lịch tự động',
    bearerAuth: true,
  })
  async getGenerationAttempts(
    @CurrentUser('id') userId: string,
    @Query() query: GenerationAttemptQueryDto,
  ) {
    return ApiResponse.success(
      await this.schedule.getGenerationAttempts(userId, query),
      'Lấy kết quả sinh lịch thành công',
    );
  }
}
