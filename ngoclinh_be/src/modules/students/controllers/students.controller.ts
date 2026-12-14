import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { BaseQueryDto } from '../../../common/dto/base-query.dto';
import { UserRole } from '../../../common/enums/user-role.enum';
import { ApiResponse } from '../../../common/response/api-response';
import { SwaggerDoc } from '../../../common/swagger/swagger-doc';
import {
  CreateStudentDto,
  CreateStudentFeeRateDto,
  CreateStudentStatusDto,
  DuplicateCheckDto,
  MonthlySheetQueryDto,
  SendMonthlySheetEmailDto,
  StudentQueryDto,
  UpdateStudentDto,
  UpsertDailyNoteDto,
} from '../dto/request/students.dto';
import { StudentsMonthlySheetService } from '../services/students-monthly-sheet.service';
import { StudentsService } from '../services/students.service';

@ApiTags('Students (STU)')
@Controller({ path: 'students', version: '1' })
export class StudentsController {
  constructor(
    private readonly students: StudentsService,
    private readonly monthlySheet: StudentsMonthlySheetService,
  ) {}

  @Get()
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Danh sách học sinh có tìm kiếm, lọc trạng thái và phân trang',
    bearerAuth: true,
  })
  async findAll(
    @CurrentUser('id') userId: string,
    @Query() query: StudentQueryDto,
  ) {
    return ApiResponse.success(
      await this.students.findAll(userId, query),
      'Lấy danh sách học sinh thành công',
    );
  }

  @Post('duplicate-check')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Kiểm tra cảnh báo hồ sơ học sinh tương tự',
    bodyType: DuplicateCheckDto,
    bearerAuth: true,
  })
  async duplicateCheck(
    @CurrentUser('id') userId: string,
    @Body() dto: DuplicateCheckDto,
  ) {
    return ApiResponse.success(
      await this.students.duplicateCheck(userId, dto),
      'Kiểm tra trùng lặp thành công',
    );
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Thêm học sinh mới',
    bodyType: CreateStudentDto,
    status: 201,
    bearerAuth: true,
  })
  async create(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateStudentDto,
  ) {
    return ApiResponse.success(
      await this.students.create(userId, dto),
      'Thêm học sinh thành công',
      HttpStatus.CREATED,
    );
  }

  @Get(':id')
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Xem chi tiết hồ sơ học sinh',
    bearerAuth: true,
  })
  async findOne(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return ApiResponse.success(
      await this.students.findOne(userId, id),
      'Lấy hồ sơ học sinh thành công',
    );
  }

  @Patch(':id')
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Cập nhật hồ sơ học sinh',
    bodyType: UpdateStudentDto,
    bearerAuth: true,
  })
  async update(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateStudentDto,
  ) {
    return ApiResponse.success(
      await this.students.update(userId, id, dto),
      'Cập nhật học sinh thành công',
    );
  }

  @Get(':id/status-history')
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Xem lịch sử trạng thái học sinh',
    bearerAuth: true,
  })
  async getStatusHistory(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Query() query: BaseQueryDto,
  ) {
    return ApiResponse.success(
      await this.students.getStatusHistory(userId, id, query),
      'Lấy lịch sử trạng thái thành công',
    );
  }

  @Post(':id/status-history')
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Ghi nhận thay đổi trạng thái học sinh',
    bodyType: CreateStudentStatusDto,
    status: 201,
    bearerAuth: true,
  })
  async addStatusHistory(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateStudentStatusDto,
  ) {
    return ApiResponse.success(
      await this.students.addStatusHistory(userId, id, dto),
      'Cập nhật trạng thái học sinh thành công',
      HttpStatus.CREATED,
    );
  }

  @Get(':id/fee-rates')
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Xem lịch sử mức học phí của học sinh',
    bearerAuth: true,
  })
  async getFeeRates(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Query() query: BaseQueryDto,
  ) {
    return ApiResponse.success(
      await this.students.getFeeRates(userId, id, query),
      'Lấy lịch sử mức phí thành công',
    );
  }

  @Post(':id/fee-rates')
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Thiết lập mức học phí mới cho học sinh',
    bodyType: CreateStudentFeeRateDto,
    status: 201,
    bearerAuth: true,
  })
  async addFeeRate(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: CreateStudentFeeRateDto,
  ) {
    return ApiResponse.success(
      await this.students.addFeeRate(userId, id, dto),
      'Thiết lập mức học phí thành công',
      HttpStatus.CREATED,
    );
  }

  @Get(':id/monthly-sheet')
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Lấy bảng theo dõi học tập & học phí theo tháng của học sinh',
    bearerAuth: true,
  })
  async getMonthlySheet(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Query() query: MonthlySheetQueryDto,
  ) {
    return ApiResponse.success(
      await this.monthlySheet.getMonthlySheet(
        userId,
        id,
        query.year,
        query.month,
      ),
      'Lấy bảng theo dõi tháng thành công',
    );
  }

  @Put(':id/daily-notes')
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Lưu hoặc xóa ghi chú theo ngày của học sinh',
    bodyType: UpsertDailyNoteDto,
    bearerAuth: true,
  })
  async upsertDailyNote(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpsertDailyNoteDto,
  ) {
    return ApiResponse.success(
      await this.monthlySheet.upsertDailyNote(userId, id, dto),
      'Lưu ghi chú ngày thành công',
    );
  }

  @Get(':id/monthly-sheet/export')
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Xuất file Excel bảng theo dõi tháng của học sinh',
    bearerAuth: true,
  })
  async exportMonthlySheetExcel(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Query() query: MonthlySheetQueryDto,
    @Res() res: Response,
  ) {
    const { buffer, filename } = await this.monthlySheet.exportExcel(
      userId,
      id,
      query.year,
      query.month,
    );
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(buffer);
  }

  @Post(':id/monthly-sheet/send-email')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Gửi bảng theo dõi tháng & học phí qua email cho phụ huynh',
    bodyType: SendMonthlySheetEmailDto,
    bearerAuth: true,
  })
  async sendMonthlySheetEmail(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SendMonthlySheetEmailDto,
  ) {
    return ApiResponse.success(
      await this.monthlySheet.sendEmailToParent(userId, id, dto),
      'Đã gửi bảng theo dõi tháng qua email cho phụ huynh',
    );
  }
}
