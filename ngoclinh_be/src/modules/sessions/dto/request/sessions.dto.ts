import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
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
  ValidateIf,
} from 'class-validator';
import { PaginationQueryDto } from '../../../../common/dto/pagination-query.dto';
import { trimString } from '../../../../common/utils/string.util';
import { LessonStatus } from '../../../schedule/constants/schedule.constant';

export class PendingConfirmationQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ example: '2026-12-13T23:59:59+07:00' })
  @IsOptional()
  @IsDateString({}, { message: 'ended_before phải là ngày giờ ISO hợp lệ' })
  ended_before?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID('4', { message: 'student_id phải là UUID hợp lệ' })
  student_id?: string;
}

export class ConfirmLessonDto {
  @ApiProperty({
    enum: [LessonStatus.TAUGHT, LessonStatus.ABSENT],
    example: LessonStatus.TAUGHT,
  })
  @IsEnum([LessonStatus.TAUGHT, LessonStatus.ABSENT], {
    message: 'Trạng thái xác nhận chỉ nhận TAUGHT hoặc ABSENT',
  })
  status: LessonStatus.TAUGHT | LessonStatus.ABSENT;

  @ApiPropertyOptional({ example: 'Học sinh xin nghỉ ốm' })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(500)
  reason?: string;

  @ApiPropertyOptional({ example: 'Hoàn thành bài tập chương 3' })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(1000)
  notes?: string;

  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  row_version: number;
}

export class PreviewStatusAdjustmentDto {
  @ApiProperty({
    enum: [LessonStatus.TAUGHT, LessonStatus.ABSENT, LessonStatus.CANCELLED],
  })
  @IsEnum([LessonStatus.TAUGHT, LessonStatus.ABSENT, LessonStatus.CANCELLED], {
    message: 'Trạng thái điều chỉnh không hợp lệ',
  })
  status: LessonStatus.TAUGHT | LessonStatus.ABSENT | LessonStatus.CANCELLED;

  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  row_version: number;
}

export class AdjustLessonStatusDto extends PreviewStatusAdjustmentDto {
  @ApiProperty({ example: 'Học sinh báo nhầm lịch nghỉ' })
  @Transform(trimString)
  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập lý do điều chỉnh trạng thái' })
  @MaxLength(500)
  reason: string;
}

export class UpdateLessonNotesDto {
  @ApiPropertyOptional({ nullable: true, example: 'Đại số' })
  @ValidateIf((_obj, val) => val !== null && val !== undefined)
  @Transform(trimString)
  @IsString()
  @MaxLength(120)
  subject?: string | null;

  @ApiPropertyOptional({ nullable: true, example: 'Luyện tập phép cộng trừ số nguyên' })
  @ValidateIf((_obj, val) => val !== null && val !== undefined)
  @Transform(trimString)
  @IsString()
  @MaxLength(4000)
  lesson_content?: string | null;

  @ApiPropertyOptional({ nullable: true, example: '4 bài' })
  @ValidateIf((_obj, val) => val !== null && val !== undefined)
  @Transform(trimString)
  @IsString()
  @MaxLength(2000)
  homework?: string | null;

  @ApiPropertyOptional({ nullable: true, example: 'Ôn tập chuyên đề hàm số' })
  @ValidateIf((_obj, val) => val !== null && val !== undefined)
  @Transform(trimString)
  @IsString()
  @MaxLength(1000)
  notes?: string | null;

  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  row_version: number;
}

export class PreviewLessonFeeDto {
  @ApiProperty({ example: 350000 })
  @Type(() => Number)
  @IsNumber()
  @Min(0, { message: 'Học phí phải lớn hơn hoặc bằng 0' })
  applied_fee: number;

  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  row_version: number;
}

export class UpdateLessonFeeDto extends PreviewLessonFeeDto {
  @ApiProperty({ example: 'Dạy tăng cường thêm 30 phút' })
  @Transform(trimString)
  @IsString()
  @IsNotEmpty({ message: 'Vui lòng nhập lý do điều chỉnh học phí' })
  @MaxLength(500)
  reason: string;
}
