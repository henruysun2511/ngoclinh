import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from '../../../common/decorators/roles.decorator';
import { UserRole } from '../../../common/enums/user-role.enum';
import { ApiResponse } from '../../../common/response/api-response';
import { AuditQueryDto } from '../dto/request/audit-query.dto';
import { AuditService } from '../services/audit.service';

@ApiTags('Admin Audit Logs')
@ApiBearerAuth()
@Roles(UserRole.ADMIN)
@Controller('admin/audit-logs')
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get('actors')
  async listActors() {
    const data = await this.auditService.listActors();
    return ApiResponse.success(data, 'Lấy danh sách người thực hiện thành công');
  }

  @Get()
  async findAll(@Query() query: AuditQueryDto) {
    const data = await this.auditService.findAll(query);
    return ApiResponse.success(data, 'Lấy nhật ký hệ thống thành công');
  }

  @Get(':id')
  async findOne(@Param('id', new ParseUUIDPipe()) id: string) {
    const data = await this.auditService.findOne(id);
    return ApiResponse.success(data, 'Lấy chi tiết nhật ký thành công');
  }
}
