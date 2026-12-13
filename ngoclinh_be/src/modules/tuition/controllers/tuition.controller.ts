import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { UserRole } from '../../../common/enums/user-role.enum';
import { ApiResponse } from '../../../common/response/api-response';
import { SwaggerDoc } from '../../../common/swagger/swagger-doc';
import {
  BillingPeriodQueryDto,
  CreateAdjustmentDto,
  CreateCorrectionDto,
  ExportTuitionDto,
  FinalizeTuitionDto,
  PreviewAdjustmentDto,
  PreviewCorrectionDto,
  TuitionAdjustmentsQueryDto,
  TuitionStatementsQueryDto,
  TuitionSummaryQueryDto,
  UpdateAdjustmentDto,
  VoidAdjustmentDto,
} from '../dto/request/tuition.dto';
import { TuitionService } from '../services/tuition.service';

@ApiTags('Tuition')
@ApiBearerAuth()
@Roles(UserRole.TUTOR, UserRole.ADMIN)
@Controller({ version: '1' })
export class TuitionController {
  constructor(private readonly tuitionService: TuitionService) {}

  @Get('billing-periods')
  @SwaggerDoc({ summary: 'Lấy danh sách kỳ học phí' })
  async listBillingPeriods(
    @CurrentUser('id') userId: string,
    @Query() query: BillingPeriodQueryDto,
  ) {
    const data = await this.tuitionService.listBillingPeriods(userId, query);
    return ApiResponse.success(data, 'Lấy danh sách kỳ học phí thành công');
  }

  @Get('tuition/summary')
  @SwaggerDoc({ summary: 'Tổng hợp học phí theo kỳ' })
  async getTuitionSummary(
    @CurrentUser('id') userId: string,
    @Query() query: TuitionSummaryQueryDto,
  ) {
    const data = await this.tuitionService.getTuitionSummary(userId, query);
    return ApiResponse.success(data, 'Lấy tổng hợp học phí thành công');
  }

  @Get('tuition/statements')
  @SwaggerDoc({ summary: 'Danh sách bảng học phí hiện có' })
  async listStatements(
    @CurrentUser('id') userId: string,
    @Query() query: TuitionStatementsQueryDto,
  ) {
    const data = await this.tuitionService.listStatements(userId, query);
    return ApiResponse.success(data, 'Lấy danh sách bảng học phí thành công');
  }

  @Get('tuition/students/:studentId/periods/:periodId')
  @SwaggerDoc({ summary: 'Chi tiết học phí học sinh theo kỳ' })
  async getStudentPeriodDetail(
    @CurrentUser('id') userId: string,
    @Param('studentId', ParseUUIDPipe) studentId: string,
    @Param('periodId', ParseUUIDPipe) periodId: string,
  ) {
    const data = await this.tuitionService.getStudentPeriodDetail(
      userId,
      studentId,
      periodId,
    );
    return ApiResponse.success(data, 'Lấy chi tiết học phí thành công');
  }

  @Post('tuition/students/:studentId/periods/:periodId/draft')
  @SwaggerDoc({ summary: 'Khởi tạo hoặc lấy bản nháp học phí' })
  async ensureDraftStatement(
    @CurrentUser('id') userId: string,
    @Param('studentId', ParseUUIDPipe) studentId: string,
    @Param('periodId', ParseUUIDPipe) periodId: string,
  ) {
    const data = await this.tuitionService.ensureDraftStatement(
      userId,
      studentId,
      periodId,
    );
    return ApiResponse.success(data, 'Khởi tạo bản nháp học phí thành công');
  }

  @Get('tuition/statements/:statementId/adjustments')
  @SwaggerDoc({ summary: 'Danh sách khoản điều chỉnh của bảng học phí' })
  async listAdjustments(
    @CurrentUser('id') userId: string,
    @Param('statementId', ParseUUIDPipe) statementId: string,
    @Query() query: TuitionAdjustmentsQueryDto,
  ) {
    const data = await this.tuitionService.listAdjustments(
      userId,
      statementId,
      query,
    );
    return ApiResponse.success(data, 'Lấy danh sách điều chỉnh thành công');
  }

  @Post('tuition/statements/:statementId/adjustments/preview')
  @SwaggerDoc({ summary: 'Xem trước tác động điều chỉnh học phí' })
  async previewAdjustment(
    @CurrentUser('id') userId: string,
    @Param('statementId', ParseUUIDPipe) statementId: string,
    @Body() dto: PreviewAdjustmentDto,
  ) {
    const data = await this.tuitionService.previewAdjustment(
      userId,
      statementId,
      dto,
    );
    return ApiResponse.success(data, 'Xem trước điều chỉnh thành công');
  }

  @Post('tuition/statements/:statementId/adjustments')
  @SwaggerDoc({ summary: 'Thêm khoản điều chỉnh học phí' })
  async createAdjustment(
    @CurrentUser('id') userId: string,
    @Param('statementId', ParseUUIDPipe) statementId: string,
    @Body() dto: CreateAdjustmentDto,
  ) {
    const data = await this.tuitionService.createAdjustment(
      userId,
      statementId,
      dto,
    );
    return ApiResponse.success(data, 'Thêm khoản điều chỉnh thành công');
  }

  @Patch('tuition/statements/:statementId/adjustments/:adjustmentKey')
  @SwaggerDoc({ summary: 'Cập nhật khoản điều chỉnh học phí' })
  async updateAdjustment(
    @CurrentUser('id') userId: string,
    @Param('statementId', ParseUUIDPipe) statementId: string,
    @Param('adjustmentKey', ParseUUIDPipe) adjustmentKey: string,
    @Body() dto: UpdateAdjustmentDto,
  ) {
    const data = await this.tuitionService.updateAdjustment(
      userId,
      statementId,
      adjustmentKey,
      dto,
    );
    return ApiResponse.success(data, 'Cập nhật khoản điều chỉnh thành công');
  }

  @Post('tuition/statements/:statementId/adjustments/:adjustmentKey/void')
  @SwaggerDoc({ summary: 'Hủy khoản điều chỉnh học phí' })
  async voidAdjustment(
    @CurrentUser('id') userId: string,
    @Param('statementId', ParseUUIDPipe) statementId: string,
    @Param('adjustmentKey', ParseUUIDPipe) adjustmentKey: string,
    @Body() dto: VoidAdjustmentDto,
  ) {
    const data = await this.tuitionService.voidAdjustment(
      userId,
      statementId,
      adjustmentKey,
      dto,
    );
    return ApiResponse.success(data, 'Hủy khoản điều chỉnh thành công');
  }

  @Get('tuition/students/:studentId/periods/:periodId/preview')
  @SwaggerDoc({ summary: 'Xem trước bảng tổng kết học phí' })
  async previewTuition(
    @CurrentUser('id') userId: string,
    @Param('studentId', ParseUUIDPipe) studentId: string,
    @Param('periodId', ParseUUIDPipe) periodId: string,
  ) {
    const data = await this.tuitionService.previewTuition(
      userId,
      studentId,
      periodId,
    );
    return ApiResponse.success(data, 'Xem trước bảng học phí thành công');
  }

  @Post('tuition/students/:studentId/periods/:periodId/finalize')
  @SwaggerDoc({ summary: 'Chốt bảng học phí của kỳ' })
  async finalizeTuition(
    @CurrentUser('id') userId: string,
    @Param('studentId', ParseUUIDPipe) studentId: string,
    @Param('periodId', ParseUUIDPipe) periodId: string,
    @Body() dto: FinalizeTuitionDto,
  ) {
    const data = await this.tuitionService.finalizeTuition(
      userId,
      studentId,
      periodId,
      dto,
    );
    return ApiResponse.success(data, 'Chốt học phí thành công');
  }

  @Get('tuition/statements/:statementId/versions')
  @SwaggerDoc({ summary: 'Danh sách phiên bản đã chốt của bảng học phí' })
  async listStatementVersions(
    @CurrentUser('id') userId: string,
    @Param('statementId', ParseUUIDPipe) statementId: string,
  ) {
    const data = await this.tuitionService.listStatementVersions(
      userId,
      statementId,
    );
    return ApiResponse.success(data, 'Lấy danh sách phiên bản thành công');
  }

  @Get('tuition/statements/:statementId/versions/:versionNo')
  @SwaggerDoc({ summary: 'Chi tiết một phiên bản bảng học phí đã chốt' })
  async getStatementVersion(
    @CurrentUser('id') userId: string,
    @Param('statementId', ParseUUIDPipe) statementId: string,
    @Param('versionNo', ParseIntPipe) versionNo: number,
  ) {
    const data = await this.tuitionService.getStatementVersion(
      userId,
      statementId,
      versionNo,
    );
    return ApiResponse.success(data, 'Lấy chi tiết phiên bản thành công');
  }

  @Post('tuition/statements/:statementId/corrections/preview')
  @SwaggerDoc({ summary: 'Xem trước điều chỉnh bảng học phí đã chốt' })
  async previewCorrection(
    @CurrentUser('id') userId: string,
    @Param('statementId', ParseUUIDPipe) statementId: string,
    @Body() dto: PreviewCorrectionDto,
  ) {
    const data = await this.tuitionService.previewCorrection(
      userId,
      statementId,
      dto,
    );
    return ApiResponse.success(data, 'Xem trước điều chỉnh sau chốt thành công');
  }

  @Post('tuition/statements/:statementId/corrections')
  @SwaggerDoc({ summary: 'Xác nhận điều chỉnh bảng học phí đã chốt' })
  async createCorrection(
    @CurrentUser('id') userId: string,
    @Param('statementId', ParseUUIDPipe) statementId: string,
    @Body() dto: CreateCorrectionDto,
  ) {
    const data = await this.tuitionService.createCorrection(
      userId,
      statementId,
      dto,
    );
    return ApiResponse.success(data, 'Điều chỉnh bảng học phí đã chốt thành công');
  }

  @Post('tuition/students/:studentId/periods/:periodId/export')
  @SwaggerDoc({ summary: 'Xuất phiếu học phí (SVG / HTML)' })
  async exportTuition(
    @CurrentUser('id') userId: string,
    @Param('studentId', ParseUUIDPipe) studentId: string,
    @Param('periodId', ParseUUIDPipe) periodId: string,
    @Body() dto: ExportTuitionDto,
    @Res() res: Response,
  ) {
    const file = await this.tuitionService.exportTuition(
      userId,
      studentId,
      periodId,
      dto,
    );
    res.setHeader('Content-Type', file.mimeType);
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${file.filename}"`,
    );
    res.send(file.buffer);
  }
}
