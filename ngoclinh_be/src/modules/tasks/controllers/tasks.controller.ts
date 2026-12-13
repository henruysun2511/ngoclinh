import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { UserRole } from '../../../common/enums/user-role.enum';
import { ApiResponse } from '../../../common/response/api-response';
import { SwaggerDoc } from '../../../common/swagger/swagger-doc';
import {
  CreateTaskDto,
  DeleteTaskDto,
  TaskChecklistDto,
  TaskQueryDto,
  TaskRemindersDto,
  TaskStatusDto,
  UpdateTaskDto,
} from '../dto/request/tasks.dto';
import { TasksService } from '../services/tasks.service';

@ApiTags('Tasks')
@ApiBearerAuth()
@Roles(UserRole.TUTOR)
@Controller({ path: 'tasks', version: '1' })
export class TasksController {
  constructor(private readonly tasks: TasksService) {}

  @Get()
  @SwaggerDoc({ summary: 'Danh sách công việc cá nhân' })
  async list(@CurrentUser('id') userId: string, @Query() query: TaskQueryDto) {
    return ApiResponse.success(
      await this.tasks.list(userId, query),
      'Lấy công việc thành công',
    );
  }
  @Get('summary')
  @SwaggerDoc({ summary: 'Tổng hợp công việc trên toàn bộ tập lọc' })
  async summary(
    @CurrentUser('id') userId: string,
    @Query() query: TaskQueryDto,
  ) {
    return ApiResponse.success(
      await this.tasks.summary(userId, query),
      'Lấy tổng hợp công việc thành công',
    );
  }
  @Get('board')
  @SwaggerDoc({ summary: 'Kanban có phân trang riêng theo trạng thái' })
  async board(@CurrentUser('id') userId: string, @Query() query: TaskQueryDto) {
    return ApiResponse.success(
      await this.tasks.board(userId, query),
      'Lấy bảng công việc thành công',
    );
  }
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @SwaggerDoc({ summary: 'Thêm công việc và chống lưu trùng', status: 201 })
  async create(@CurrentUser('id') userId: string, @Body() dto: CreateTaskDto) {
    return ApiResponse.success(
      await this.tasks.create(userId, dto),
      'Đã thêm công việc',
      HttpStatus.CREATED,
    );
  }
  @Get(':id/history')
  @SwaggerDoc({ summary: 'Lịch sử công việc cá nhân' })
  async history(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Query() query: TaskQueryDto,
  ) {
    return ApiResponse.success(
      await this.tasks.history(userId, id, query),
      'Lấy lịch sử thành công',
    );
  }
  @Get(':id')
  @SwaggerDoc({ summary: 'Chi tiết công việc cá nhân' })
  async detail(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return ApiResponse.success(
      await this.tasks.detail(userId, id),
      'Lấy chi tiết thành công',
    );
  }
  @Patch(':id/status')
  @SwaggerDoc({ summary: 'Chuyển trạng thái với kiểm tra phiên bản và lý do' })
  async status(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: TaskStatusDto,
  ) {
    return ApiResponse.success(
      await this.tasks.changeStatus(userId, id, dto),
      'Đã cập nhật trạng thái',
    );
  }
  @Put(':id/checklist')
  @SwaggerDoc({ summary: 'Cập nhật checklist và thứ tự các mục' })
  async checklist(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: TaskChecklistDto,
  ) {
    return ApiResponse.success(
      await this.tasks.checklist(userId, id, dto.row_version, dto.items),
      'Đã cập nhật checklist',
    );
  }
  @Put(':id/reminders')
  @SwaggerDoc({ summary: 'Thay thế lịch nhắc của công việc' })
  async reminders(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: TaskRemindersDto,
  ) {
    return ApiResponse.success(
      await this.tasks.reminders(userId, id, dto.row_version, dto.reminders),
      'Đã cập nhật nhắc nhở',
    );
  }
  @Patch(':id')
  @SwaggerDoc({ summary: 'Sửa công việc với kiểm tra phiên bản' })
  async update(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTaskDto,
  ) {
    return ApiResponse.success(
      await this.tasks.update(userId, id, dto),
      'Đã cập nhật công việc',
    );
  }
  @Delete(':id')
  @SwaggerDoc({ summary: 'Xóa mềm công việc sau xác nhận' })
  async remove(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: DeleteTaskDto,
  ) {
    return ApiResponse.success(
      await this.tasks.remove(userId, id, dto.row_version, dto.confirmed),
      'Đã xóa công việc',
    );
  }
}
