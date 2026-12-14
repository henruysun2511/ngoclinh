import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { BaseQueryDto } from '../../../../common/dto/base-query.dto';
import { trimString } from '../../../../common/utils/string.util';
import {
  GenerationResult,
  LessonStatus,
} from '../../constants/schedule.constant';

const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/;

export class LessonQueryDto {
  @ApiProperty({ example: '2026-12-01T00:00:00+07:00' })
  @IsDateString({}, { message: 'from phải là thời điểm ISO hợp lệ' })
  from: string;

  @ApiProperty({ example: '2027-01-01T00:00:00+07:00' })
  @IsDateString({}, { message: 'to phải là thời điểm ISO hợp lệ' })
  to: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID('4', { message: 'student_id không hợp lệ' })
  student_id?: string;

  @ApiPropertyOptional({ enum: LessonStatus })
  @IsOptional()
  @IsEnum(LessonStatus, { message: 'Trạng thái buổi học không hợp lệ' })
  status?: LessonStatus;
}

export class CheckConflictDto {
  @ApiProperty()
  @IsUUID('4', { message: 'student_id không hợp lệ' })
  student_id: string;

  @ApiProperty({ example: '2026-12-15T17:00:00+07:00' })
  @IsDateString({}, { message: 'start_at không hợp lệ' })
  start_at: string;

  @ApiProperty({ example: '2026-12-15T18:30:00+07:00' })
  @IsDateString({}, { message: 'end_at không hợp lệ' })
  end_at: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID('4')
  exclude_lesson_id?: string;
}

export class CreateManualLessonDto {
  @ApiProperty()
  @IsUUID('4', { message: 'student_id không hợp lệ' })
  student_id: string;

  @ApiProperty({ example: '2026-12-15T17:00:00+07:00' })
  @IsDateString({}, { message: 'start_at không hợp lệ' })
  start_at: string;

  @ApiProperty({ example: '2026-12-15T18:30:00+07:00' })
  @IsDateString({}, { message: 'end_at không hợp lệ' })
  end_at: string;

  @ApiPropertyOptional({ example: 200000 })
  @IsOptional()
  @IsInt({ message: 'Mức phí áp dụng phải là số nguyên VND' })
  @Min(0)
  @Max(100_000_000)
  applied_fee?: number;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(trimString)
  @IsString()
  @MaxLength(120)
  subject?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(trimString)
  @IsString()
  @MaxLength(4000)
  lesson_content?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(trimString)
  @IsString()
  @MaxLength(2000)
  homework?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(trimString)
  @IsString()
  @MaxLength(2000)
  notes?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID('4')
  request_key?: string;
}

export class UpdateLessonDto {
  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(trimString)
  @IsString()
  @MaxLength(120)
  subject?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(trimString)
  @IsString()
  @MaxLength(4000)
  lesson_content?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(trimString)
  @IsString()
  @MaxLength(2000)
  homework?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(trimString)
  @IsString()
  @MaxLength(2000)
  notes?: string | null;

  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  row_version: number;
}

export class RescheduleLessonDto {
  @ApiProperty({ example: '2026-12-16T17:00:00+07:00' })
  @IsDateString({}, { message: 'start_at không hợp lệ' })
  start_at: string;

  @ApiProperty({ example: '2026-12-16T18:30:00+07:00' })
  @IsDateString({}, { message: 'end_at không hợp lệ' })
  end_at: string;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(trimString)
  @IsString()
  @MaxLength(500)
  reason?: string | null;

  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  row_version: number;
}

export class CancelLessonDto {
  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(trimString)
  @IsString()
  @MaxLength(500)
  reason?: string | null;

  @ApiProperty({ example: true })
  @IsBoolean()
  confirmed: boolean;

  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  row_version: number;
}

export class RecurringSlotDto {
  @ApiProperty({ example: 1, description: '1 = Thứ 2 .. 7 = Chủ nhật' })
  @IsInt()
  @Min(1)
  @Max(7)
  weekday: number;

  @ApiProperty({ example: '17:00' })
  @Matches(TIME_REGEX, { message: 'Giờ bắt đầu phải theo định dạng HH:mm' })
  start_time: string;

  @ApiProperty({ example: '18:30' })
  @Matches(TIME_REGEX, { message: 'Giờ kết thúc phải theo định dạng HH:mm' })
  end_time: string;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(trimString)
  @IsString()
  @MaxLength(500)
  notes?: string | null;
}

export class CreateRecurringScheduleDto {
  @ApiProperty({ type: [RecurringSlotDto] })
  @IsArray()
  @ArrayMinSize(1, { message: 'Cần ít nhất 1 khung giờ lặp' })
  @ValidateNested({ each: true })
  @Type(() => RecurringSlotDto)
  slots: RecurringSlotDto[];

  @ApiProperty({ example: '2026-12-01' })
  @IsDateString({}, { message: 'valid_from phải theo định dạng YYYY-MM-DD' })
  valid_from: string;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @IsDateString({}, { message: 'valid_to phải theo định dạng YYYY-MM-DD' })
  valid_to?: string | null;
}

export class UpdateRecurringVersionDto extends RecurringSlotDto {
  @ApiProperty({ example: '2026-12-15' })
  @IsDateString({}, { message: 'valid_from phải theo định dạng YYYY-MM-DD' })
  valid_from: string;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @IsDateString({}, { message: 'valid_to phải theo định dạng YYYY-MM-DD' })
  valid_to?: string | null;

  @ApiProperty()
  @IsUUID('4')
  expected_schedule_id: string;
}

export class GenerateLessonsDto {
  @ApiProperty({ example: '2026-12-01' })
  @IsDateString()
  from_date: string;

  @ApiProperty({ example: '2026-12-31' })
  @IsDateString()
  to_date: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID('4')
  student_id?: string;
}

export class GenerationAttemptQueryDto extends BaseQueryDto {
  @ApiPropertyOptional({ enum: GenerationResult })
  @IsOptional()
  @IsEnum(GenerationResult)
  result?: GenerationResult;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID('4')
  student_id?: string;
}
