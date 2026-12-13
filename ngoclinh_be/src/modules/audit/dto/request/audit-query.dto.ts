import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { BaseQueryDto } from '../../../../common/dto/base-query.dto';
import { AuditAction, AuditModuleName } from '../../constants/audit.constant';

export class AuditQueryDto extends BaseQueryDto {
  @ApiPropertyOptional({ enum: AuditModuleName })
  @IsOptional()
  @IsEnum(AuditModuleName)
  module?: AuditModuleName;

  @ApiPropertyOptional({ enum: AuditAction })
  @IsOptional()
  @IsEnum(AuditAction)
  action?: AuditAction;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID('4')
  actor_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  entity_type?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  from?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  to?: string;
}
