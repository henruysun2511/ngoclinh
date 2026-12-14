import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { UserRole } from '../../../common/enums/user-role.enum';
import { ApiResponse } from '../../../common/response/api-response';
import { SwaggerDoc } from '../../../common/swagger/swagger-doc';
import { DashboardService } from '../services/dashboard.service';

@ApiTags('Dashboard')
@ApiBearerAuth()
@Roles(UserRole.TUTOR, UserRole.ADMIN)
@Controller({ version: '1', path: 'dashboard' })
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('teaching')
  @SwaggerDoc({ summary: 'Tổng quan giảng dạy' })
  async getTeaching(
    @CurrentUser('id') userId: string,
    @Query('month') month?: string,
  ) {
    const data = await this.dashboardService.getTeachingOverview(userId, month);
    return ApiResponse.success(data, 'Lấy tổng quan giảng dạy thành công');
  }

  @Get('tasks')
  @SwaggerDoc({ summary: 'Lịch sắp tới và công việc cần xử lý' })
  async getTasks(@CurrentUser('id') userId: string) {
    const data = await this.dashboardService.getTasks(userId);
    return ApiResponse.success(data, 'Lấy công việc cần xử lý thành công');
  }

  @Get('finance')
  @SwaggerDoc({ summary: 'Tổng quan học phí và công nợ' })
  async getFinance(
    @CurrentUser('id') userId: string,
    @Query('month') month?: string,
  ) {
    const data = await this.dashboardService.getFinanceOverview(userId, month);
    return ApiResponse.success(data, 'Lấy tổng quan tài chính thành công');
  }

  @Roles(UserRole.ADMIN)
  @Get('admin')
  @SwaggerDoc({ summary: 'Tổng quan hệ thống dành cho Admin' })
  async getAdminOverview(@CurrentUser('id') adminId: string) {
    const data = await this.dashboardService.getAdminOverview(adminId);
    return ApiResponse.success(data, 'Lấy tổng quan admin thành công');
  }
}
