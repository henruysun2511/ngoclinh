import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { trimString } from '../../../../common/utils/string.util';
import {
  BillingDueRule,
  BillingPeriodMode,
  ReminderChannel,
} from '../../constants/settings.constant';

export class BillingPreviewDto {
  @ApiProperty({ enum: BillingPeriodMode, example: BillingPeriodMode.CALENDAR_MONTH })
  @IsEnum(BillingPeriodMode, { message: 'Chu kỳ tổng kết không hợp lệ' })
  period_mode: BillingPeriodMode = BillingPeriodMode.CALENDAR_MONTH;

  @ApiProperty({ enum: BillingDueRule, example: BillingDueRule.DAYS_AFTER_CLOSE })
  @IsEnum(BillingDueRule, { message: 'Quy tắc hạn thanh toán không hợp lệ' })
  due_rule: BillingDueRule;

  @ApiProperty({ example: 7 })
  @IsInt({ message: 'Giá trị hạn thanh toán phải là số nguyên' })
  @Min(0, { message: 'Giá trị hạn thanh toán tối thiểu là 0' })
  @Max(365, { message: 'Giá trị hạn thanh toán tối đa là 365' })
  due_value: number;

  @ApiProperty({ example: '2026-12-01' })
  @IsDateString({}, { message: 'Ngày hiệu lực phải có định dạng YYYY-MM-DD' })
  valid_from: string;

  @ApiPropertyOptional({ example: '2026-12-31' })
  @IsOptional()
  @IsDateString({}, { message: 'Ngày chốt minh họa không hợp lệ' })
  sample_close_date?: string;
}

export class CreateBillingVersionDto extends BillingPreviewDto {
  @ApiProperty({ example: '53cc2081-1092-460e-934a-0f019ec9ee26' })
  @IsUUID('4', { message: 'expected_setting_id không hợp lệ' })
  expected_setting_id: string;
}

export class UpdateReminderDto {
  @ApiProperty({ example: true })
  @IsBoolean({ message: 'is_enabled phải là boolean' })
  is_enabled: boolean;

  @ApiPropertyOptional({ enum: ReminderChannel, default: ReminderChannel.IN_APP })
  @IsOptional()
  @IsEnum(ReminderChannel, { message: 'Kênh nhắc nhở không hợp lệ' })
  channel: ReminderChannel = ReminderChannel.IN_APP;

  @ApiPropertyOptional({ nullable: true, example: 30 })
  @IsOptional()
  @IsInt({ message: 'offset_minutes phải là số nguyên' })
  @Min(0, { message: 'offset_minutes phải lớn hơn hoặc bằng 0' })
  @Max(10080, { message: 'offset_minutes tối đa 10080 phút' })
  offset_minutes?: number | null;

  @ApiPropertyOptional({ nullable: true, example: 1440 })
  @IsOptional()
  @IsInt({ message: 'repeat_minutes phải là số nguyên' })
  @Min(1, { message: 'repeat_minutes phải lớn hơn 0' })
  @Max(43200, { message: 'repeat_minutes tối đa 43200 phút' })
  repeat_minutes?: number | null;

  @ApiPropertyOptional({ nullable: true, example: 1 })
  @IsOptional()
  @IsInt({ message: 'billing_day phải là số nguyên' })
  @Min(1, { message: 'Ngày nhắc tổng kết từ 1 đến 31' })
  @Max(31, { message: 'Ngày nhắc tổng kết từ 1 đến 31' })
  billing_day?: number | null;

  @ApiPropertyOptional({ nullable: true, example: '08:00' })
  @IsOptional()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/, {
    message: 'Giờ nhắc nhở phải theo định dạng HH:mm',
  })
  local_time?: string | null;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean({ message: 'late_reminder_enabled phải là boolean' })
  late_reminder_enabled?: boolean;

  @ApiProperty({ example: 1 })
  @IsInt({ message: 'row_version phải là số nguyên' })
  @Min(1, { message: 'row_version phải >= 1' })
  row_version: number;
}

export class TuitionDisplayOptionsDto {
  @ApiProperty({ example: true })
  @IsBoolean()
  show_previous_debt: boolean;

  @ApiProperty({ example: true })
  @IsBoolean()
  show_lesson_notes: boolean;

  @ApiProperty({ example: true })
  @IsBoolean()
  show_unit_price: boolean;
}

export class TuitionTemplatePreviewDto {
  @ApiProperty({ example: 'Phiếu báo học phí tháng' })
  @Transform(trimString)
  @IsString()
  @Length(1, 150, { message: 'Tiêu đề dài 1–150 ký tự' })
  title: string;

  @ApiPropertyOptional({ nullable: true, example: 'Cô Ngọc Linh' })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(100, { message: 'Tên hiển thị tối đa 100 ký tự' })
  teacher_display_name?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(1000, { message: 'Hướng dẫn thanh toán tối đa 1000 ký tự' })
  payment_instructions?: string | null;

  @ApiProperty({ type: TuitionDisplayOptionsDto })
  @ValidateNested()
  @Type(() => TuitionDisplayOptionsDto)
  display_options: TuitionDisplayOptionsDto;
}

export class CreateTuitionTemplateVersionDto extends TuitionTemplatePreviewDto {
  @ApiProperty({ example: 1 })
  @IsInt({ message: 'expected_version_no phải là số nguyên' })
  @Min(1, { message: 'expected_version_no phải >= 1' })
  expected_version_no: number;
}

export class ResetTuitionTemplateDto {
  @ApiProperty({ example: 1 })
  @IsInt({ message: 'expected_version_no phải là số nguyên' })
  @Min(1, { message: 'expected_version_no phải >= 1' })
  expected_version_no: number;
}
