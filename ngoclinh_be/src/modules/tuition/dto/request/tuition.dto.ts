import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { PaginationQueryDto } from '../../../../common/dto/pagination-query.dto';
import { trimString } from '../../../../common/utils/string.util';
import {
  TuitionAdjustmentKind,
  TuitionStatementStatus,
} from '../../constants/tuition.constant';

export class BillingPeriodQueryDto {
  @ApiPropertyOptional({ example: '2026-01-01' })
  @IsOptional()
  @IsString()
  from?: string;

  @ApiPropertyOptional({ example: '2026-12-31' })
  @IsOptional()
  @IsString()
  to?: string;
}

export class TuitionSummaryQueryDto extends PaginationQueryDto {
  @ApiProperty()
  @IsUUID('4', { message: 'period_id phải là UUID hợp lệ' })
  period_id: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID('4')
  student_id?: string;

  @ApiPropertyOptional({ enum: ['NONE', 'DRAFT', 'FINALIZED'] })
  @IsOptional()
  @IsEnum(['NONE', 'DRAFT', 'FINALIZED'])
  status?: 'NONE' | 'DRAFT' | 'FINALIZED';
}

export class TuitionStatementsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID('4')
  period_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID('4')
  student_id?: string;

  @ApiPropertyOptional({ enum: TuitionStatementStatus })
  @IsOptional()
  @IsEnum(TuitionStatementStatus)
  status?: TuitionStatementStatus;
}

export class TuitionAdjustmentsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  include_history?: boolean;
}

export class PreviewAdjustmentDto {
  @ApiProperty({ enum: ['CREATE', 'UPDATE', 'VOID'] })
  @IsEnum(['CREATE', 'UPDATE', 'VOID'])
  operation: 'CREATE' | 'UPDATE' | 'VOID';

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID('4')
  adjustment_key?: string;

  @ApiPropertyOptional({ enum: TuitionAdjustmentKind })
  @IsOptional()
  @IsEnum(TuitionAdjustmentKind)
  kind?: TuitionAdjustmentKind;

  @ApiPropertyOptional({ example: 100000 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1, { message: 'Số tiền điều chỉnh phải lớn hơn 0' })
  amount?: number;

  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  row_version: number;
}

export class CreateAdjustmentDto {
  @ApiProperty({ enum: TuitionAdjustmentKind })
  @IsEnum(TuitionAdjustmentKind)
  kind: TuitionAdjustmentKind;

  @ApiProperty({ example: 100000 })
  @Type(() => Number)
  @IsNumber()
  @Min(1, { message: 'Số tiền điều chỉnh phải lớn hơn 0' })
  amount: number;

  @ApiProperty({ example: 'Thưởng chuyên cần' })
  @Transform(trimString)
  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập lý do điều chỉnh' })
  @MaxLength(500)
  reason: string;

  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  row_version: number;
}

export class UpdateAdjustmentDto extends CreateAdjustmentDto {}

export class VoidAdjustmentDto {
  @ApiProperty({ example: 'Nhập nhầm học sinh' })
  @Transform(trimString)
  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập lý do hủy khoản điều chỉnh' })
  @MaxLength(500)
  reason: string;

  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  row_version: number;
}

export class FinalizeTuitionDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  preview_token: string;

  @ApiProperty({ example: true })
  @IsBoolean()
  confirmed: boolean;
}

export class CorrectionLineDto {
  @ApiProperty({ example: 'Điều chỉnh bổ sung buổi dạy bù' })
  @Transform(trimString)
  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập mô tả khoản điều chỉnh' })
  @MaxLength(300)
  description: string;

  @ApiProperty({ example: 150000 })
  @Type(() => Number)
  @IsNumber()
  amount: number;
}

export class PreviewCorrectionDto {
  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  expected_version_no: number;

  @ApiProperty({ type: [CorrectionLineDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CorrectionLineDto)
  corrections: CorrectionLineDto[];

  @ApiProperty({ example: 'Cập nhật lại buổi dạy bù đã xác nhận muộn' })
  @Transform(trimString)
  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập lý do điều chỉnh sau chốt' })
  @MaxLength(500)
  reason: string;
}

export class CreateCorrectionDto extends PreviewCorrectionDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  preview_token: string;
}

export class ExportTuitionDto {
  @ApiPropertyOptional({ enum: ['svg', 'html'], default: 'svg' })
  @IsOptional()
  @IsEnum(['svg', 'html'])
  format?: 'svg' | 'html';

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  version_no?: number;
}
