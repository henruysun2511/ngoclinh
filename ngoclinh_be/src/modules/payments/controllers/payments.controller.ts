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
import { BaseQueryDto } from '../../../common/dto/base-query.dto';
import { UserRole } from '../../../common/enums/user-role.enum';
import { ApiResponse } from '../../../common/response/api-response';
import { SwaggerDoc } from '../../../common/swagger/swagger-doc';
import {
  CreatePaymentDto,
  DebtQueryDto,
  PaymentQueryDto,
  PreviewEditPaymentDto,
  PreviewPaymentDto,
  StudentDebtsQueryDto,
  UpdatePaymentDto,
  VoidPaymentDto,
} from '../dto/request/payments.dto';
import { PaymentsService } from '../services/payments.service';

@ApiTags('Payments')
@ApiBearerAuth()
@Roles(UserRole.TUTOR, UserRole.ADMIN)
@Controller({ version: '1' })
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Get('debts')
  @SwaggerDoc({ summary: 'Danh sách công nợ học sinh' })
  async listDebts(
    @CurrentUser('id') userId: string,
    @Query() query: DebtQueryDto,
  ) {
    const data = await this.paymentsService.listDebts(userId, query);
    return ApiResponse.success(data, 'Lấy danh sách công nợ thành công');
  }

  @Get('debts/:statementId')
  @SwaggerDoc({ summary: 'Chi tiết một khoản công nợ' })
  async getDebtDetail(
    @CurrentUser('id') userId: string,
    @Param('statementId', ParseUUIDPipe) statementId: string,
  ) {
    const data = await this.paymentsService.getDebtDetail(userId, statementId);
    return ApiResponse.success(data, 'Lấy chi tiết công nợ thành công');
  }

  @Get('students/:studentId/debts')
  @SwaggerDoc({ summary: 'Công nợ qua các tháng của một học sinh' })
  async getStudentDebts(
    @CurrentUser('id') userId: string,
    @Param('studentId', ParseUUIDPipe) studentId: string,
    @Query() query: StudentDebtsQueryDto,
  ) {
    const data = await this.paymentsService.getStudentDebts(
      userId,
      studentId,
      query,
    );
    return ApiResponse.success(data, 'Lấy công nợ học sinh thành công');
  }

  @Get('payments')
  @SwaggerDoc({ summary: 'Danh sách giao dịch thanh toán' })
  async listPayments(
    @CurrentUser('id') userId: string,
    @Query() query: PaymentQueryDto,
  ) {
    const data = await this.paymentsService.listPayments(userId, query);
    return ApiResponse.success(data, 'Lấy danh sách thanh toán thành công');
  }

  @Post('payments/preview')
  @SwaggerDoc({ summary: 'Xem trước số dư công nợ sau khi ghi nhận thanh toán' })
  async previewPayment(
    @CurrentUser('id') userId: string,
    @Body() dto: PreviewPaymentDto,
  ) {
    const data = await this.paymentsService.previewPayment(userId, dto);
    return ApiResponse.success(data, 'Xem trước thanh toán thành công');
  }

  @Post('payments')
  @SwaggerDoc({ summary: 'Ghi nhận giao dịch thanh toán mới' })
  async createPayment(
    @CurrentUser('id') userId: string,
    @Body() dto: CreatePaymentDto,
  ) {
    const data = await this.paymentsService.createPayment(userId, dto);
    return ApiResponse.success(data, 'Ghi nhận thanh toán thành công');
  }

  @Get('payments/:id')
  @SwaggerDoc({ summary: 'Chi tiết giao dịch thanh toán' })
  async getPaymentDetail(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    const data = await this.paymentsService.getPaymentDetail(userId, id);
    return ApiResponse.success(data, 'Lấy chi tiết thanh toán thành công');
  }

  @Get('payments/:id/history')
  @SwaggerDoc({ summary: 'Lịch sử thay đổi giao dịch thanh toán' })
  async getPaymentHistory(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Query() query: BaseQueryDto,
  ) {
    const data = await this.paymentsService.getPaymentHistory(
      userId,
      id,
      query,
    );
    return ApiResponse.success(data, 'Lấy lịch sử thanh toán thành công');
  }

  @Post('payments/:id/preview')
  @SwaggerDoc({ summary: 'Xem trước tác động sửa hoặc hủy giao dịch' })
  async previewEditPayment(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: PreviewEditPaymentDto,
  ) {
    const data = await this.paymentsService.previewEditPayment(userId, id, dto);
    return ApiResponse.success(data, 'Xem trước cập nhật thanh toán thành công');
  }

  @Patch('payments/:id')
  @SwaggerDoc({ summary: 'Cập nhật giao dịch thanh toán' })
  async updatePayment(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdatePaymentDto,
  ) {
    const data = await this.paymentsService.updatePayment(userId, id, dto);
    return ApiResponse.success(data, 'Cập nhật thanh toán thành công');
  }

  @Post('payments/:id/void')
  @SwaggerDoc({ summary: 'Hủy giao dịch ghi nhầm' })
  async voidPayment(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: VoidPaymentDto,
  ) {
    const data = await this.paymentsService.voidPayment(userId, id, dto);
    return ApiResponse.success(data, 'Đã hủy giao dịch thanh toán');
  }
}
