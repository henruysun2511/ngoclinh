import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseEnumPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { BaseQueryDto } from '../../../common/dto/base-query.dto';
import { UserRole } from '../../../common/enums/user-role.enum';
import { ApiResponse } from '../../../common/response/api-response';
import { SwaggerDoc } from '../../../common/swagger/swagger-doc';
import { ReminderType } from '../constants/settings.constant';
import {
  BillingPreviewDto,
  CreateBillingVersionDto,
  CreateTuitionTemplateVersionDto,
  ResetTuitionTemplateDto,
  TuitionTemplatePreviewDto,
  UpdateReminderDto,
} from '../dto/request/settings.dto';
import { SettingsService } from '../services/settings.service';

@ApiTags('Settings (CFG)')
@Controller({ path: 'settings', version: '1' })
export class SettingsController {
  constructor(private readonly settings: SettingsService) {}

  @Get('billing')
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Xem cấu hình kỳ tổng kết và hạn thanh toán hiện hành',
    bearerAuth: true,
  })
  async getBilling(
    @CurrentUser('id') userId: string,
    @Query('effective_date') effectiveDate?: string,
  ) {
    return ApiResponse.success(
      await this.settings.getBilling(userId, effectiveDate),
      'Lấy cấu hình học phí thành công',
    );
  }

  @Get('billing/history')
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Xem lịch sử phiên bản cấu hình học phí',
    bearerAuth: true,
  })
  async getBillingHistory(
    @CurrentUser('id') userId: string,
    @Query() query: BaseQueryDto,
  ) {
    return ApiResponse.success(
      await this.settings.getBillingHistory(userId, query),
      'Lấy lịch sử cấu hình thành công',
    );
  }

  @Post('billing/preview')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Xem trước kỳ tổng kết và hạn thanh toán',
    bodyType: BillingPreviewDto,
    bearerAuth: true,
  })
  previewBilling(@Body() dto: BillingPreviewDto) {
    return ApiResponse.success(
      this.settings.previewBilling(dto),
      'Xem trước cấu hình thành công',
    );
  }

  @Post('billing/versions')
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Lưu phiên bản cấu hình kỳ tổng kết và hạn thanh toán mới',
    bodyType: CreateBillingVersionDto,
    status: 201,
    bearerAuth: true,
  })
  async createBillingVersion(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateBillingVersionDto,
  ) {
    return ApiResponse.success(
      await this.settings.createBillingVersion(userId, dto),
      'Lưu cấu hình học phí thành công',
      HttpStatus.CREATED,
    );
  }

  @Get('reminders')
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Xem cấu hình các loại nhắc nhở',
    bearerAuth: true,
  })
  async getReminders(@CurrentUser('id') userId: string) {
    return ApiResponse.success(
      await this.settings.getReminders(userId),
      'Lấy cấu hình nhắc nhở thành công',
    );
  }

  @Put('reminders/:type')
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Cập nhật cấu hình nhắc nhở theo loại',
    bodyType: UpdateReminderDto,
    bearerAuth: true,
  })
  async updateReminder(
    @CurrentUser('id') userId: string,
    @Param('type', new ParseEnumPipe(ReminderType)) type: ReminderType,
    @Body() dto: UpdateReminderDto,
  ) {
    return ApiResponse.success(
      await this.settings.updateReminder(userId, type, dto),
      'Cập nhật cấu hình nhắc nhở thành công',
    );
  }

  @Get('tuition-template')
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Xem mẫu bảng học phí hiện hành',
    bearerAuth: true,
  })
  async getTuitionTemplate(@CurrentUser('id') userId: string) {
    return ApiResponse.success(
      await this.settings.getTuitionTemplate(userId),
      'Lấy mẫu bảng học phí thành công',
    );
  }

  @Post('tuition-template/preview')
  @HttpCode(HttpStatus.OK)
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Xem thử mẫu bảng học phí',
    bodyType: TuitionTemplatePreviewDto,
    bearerAuth: true,
  })
  previewTuitionTemplate(@Body() dto: TuitionTemplatePreviewDto) {
    return ApiResponse.success(
      this.settings.previewTuitionTemplate(dto),
      'Xem thử mẫu bảng học phí thành công',
    );
  }

  @Post('tuition-template/versions')
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Lưu phiên bản mẫu bảng học phí mới',
    bodyType: CreateTuitionTemplateVersionDto,
    status: 201,
    bearerAuth: true,
  })
  async createTuitionTemplateVersion(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateTuitionTemplateVersionDto,
  ) {
    return ApiResponse.success(
      await this.settings.createTuitionTemplateVersion(userId, dto),
      'Lưu mẫu bảng học phí thành công',
      HttpStatus.CREATED,
    );
  }

  @Post('tuition-template/reset')
  @HttpCode(HttpStatus.CREATED)
  @Roles(UserRole.TUTOR, UserRole.ADMIN)
  @SwaggerDoc({
    summary: 'Khôi phục mẫu bảng học phí mặc định',
    bodyType: ResetTuitionTemplateDto,
    status: 201,
    bearerAuth: true,
  })
  async resetTuitionTemplate(
    @CurrentUser('id') userId: string,
    @Body() dto: ResetTuitionTemplateDto,
  ) {
    return ApiResponse.success(
      await this.settings.resetTuitionTemplate(userId, dto),
      'Khôi phục mẫu mặc định thành công',
      HttpStatus.CREATED,
    );
  }
}
