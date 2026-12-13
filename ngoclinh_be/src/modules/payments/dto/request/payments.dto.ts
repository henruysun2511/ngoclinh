import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDateString,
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
  DebtPaymentStatus,
  PaymentMethod,
  PaymentStatus,
} from '../../constants/payments.constant';

export class DebtQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID('4')
  student_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID('4')
  period_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  overdue?: boolean;

  @ApiPropertyOptional({ description: 'Chỉ lấy các khoản còn dư nợ' })
  @IsOptional()
  @Transform(({ value }) =>
    value === 'true' ? true : value === 'false' ? false : value,
  )
  @IsBoolean()
  outstanding?: boolean;

  @ApiPropertyOptional({ enum: DebtPaymentStatus })
  @IsOptional()
  @IsEnum(DebtPaymentStatus)
  payment_status?: DebtPaymentStatus;
}

export class StudentDebtsQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID('4')
  period_id?: string;
}

export class PaymentQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID('4')
  student_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  received_from?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  received_to?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID('4')
  period_id?: string;

  @ApiPropertyOptional({ enum: PaymentMethod })
  @IsOptional()
  @IsEnum(PaymentMethod)
  method?: PaymentMethod;

  @ApiPropertyOptional({ enum: PaymentStatus })
  @IsOptional()
  @IsEnum(PaymentStatus)
  status?: PaymentStatus;
}

export class PaymentAllocationInputDto {
  @ApiProperty()
  @IsUUID('4', { message: 'statement_id phải là UUID hợp lệ' })
  statement_id: string;

  @ApiProperty({ example: 500000 })
  @Type(() => Number)
  @IsNumber()
  @Min(1, { message: 'Số tiền phân bổ phải lớn hơn 0' })
  amount: number;
}

export class PreviewPaymentDto {
  @ApiProperty()
  @IsUUID('4')
  student_id: string;

  @ApiProperty({ example: 500000 })
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  amount: number;

  @ApiProperty({ example: '2026-12-13' })
  @IsDateString()
  received_date: string;

  @ApiProperty({ type: [PaymentAllocationInputDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => PaymentAllocationInputDto)
  allocations: PaymentAllocationInputDto[];
}

export class CreatePaymentDto extends PreviewPaymentDto {
  @ApiPropertyOptional({ enum: PaymentMethod })
  @IsOptional()
  @IsEnum(PaymentMethod)
  method?: PaymentMethod;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(150)
  reference_code?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(1000)
  notes?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID('4')
  request_key?: string;
}

export class PreviewEditPaymentDto {
  @ApiProperty({ enum: ['UPDATE', 'VOID'] })
  @IsEnum(['UPDATE', 'VOID'])
  operation: 'UPDATE' | 'VOID';

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  amount?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  received_date?: string;

  @ApiPropertyOptional({ type: [PaymentAllocationInputDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PaymentAllocationInputDto)
  allocations?: PaymentAllocationInputDto[];

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  row_version: number;
}

export class UpdatePaymentDto {
  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  amount?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  received_date?: string;

  @ApiPropertyOptional({ enum: PaymentMethod })
  @IsOptional()
  @IsEnum(PaymentMethod)
  method?: PaymentMethod;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(150)
  reference_code?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(1000)
  notes?: string;

  @ApiPropertyOptional({ type: [PaymentAllocationInputDto] })
  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => PaymentAllocationInputDto)
  allocations?: PaymentAllocationInputDto[];

  @ApiProperty()
  @Transform(trimString)
  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập lý do cập nhật giao dịch' })
  @MaxLength(500)
  reason: string;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  row_version: number;
}

export class VoidPaymentDto {
  @ApiProperty()
  @Transform(trimString)
  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập lý do hủy giao dịch' })
  @MaxLength(500)
  reason: string;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  row_version: number;
}
