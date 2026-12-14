import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsDateString,
  IsEmail,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  Length,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { BaseQueryDto } from '../../../../common/dto/base-query.dto';
import {
  normalizeEmail,
  trimString,
} from '../../../../common/utils/string.util';
import { StudentSortBy, StudentStatus } from '../../constants/students.constant';

const PHONE_REGEX = /^\+?[0-9][0-9 ()-]{5,30}[0-9]$/;

export class StudentQueryDto extends BaseQueryDto {
  @ApiPropertyOptional({ enum: StudentStatus })
  @ValidateIf((_o, v) => v !== undefined)
  @IsEnum(StudentStatus, { message: 'Trạng thái học sinh không hợp lệ' })
  status?: StudentStatus;

  @ApiPropertyOptional({
    enum: StudentSortBy,
    default: StudentSortBy.CREATED_AT,
  })
  @IsEnum(StudentSortBy, { message: 'Trường sắp xếp không hợp lệ' })
  sort_by: StudentSortBy = StudentSortBy.CREATED_AT;
}

export class DuplicateCheckDto {
  @ApiProperty({ example: 'Nguyễn Minh An' })
  @Transform(trimString)
  @IsString()
  @Length(1, 100, { message: 'Họ tên dài 1–100 ký tự' })
  full_name: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  student_phone?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  guardian_phone?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Transform(normalizeEmail)
  @IsString()
  student_email?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Transform(normalizeEmail)
  @IsString()
  guardian_email?: string | null;
}

export class InitialFeeDto {
  @ApiProperty({ example: 200000 })
  @IsInt({ message: 'Mức học phí phải là số nguyên VND' })
  @Min(0, { message: 'Mức học phí tối thiểu là 0' })
  @Max(100_000_000, { message: 'Mức học phí tối đa 100.000.000 đ' })
  amount: number;

  @ApiProperty({ example: '2026-12-01' })
  @IsDateString({}, { message: 'Ngày hiệu lực phải theo định dạng YYYY-MM-DD' })
  valid_from: string;
}

export class CreateStudentDto {
  @ApiProperty({ example: 'Nguyễn Minh An' })
  @Transform(trimString)
  @IsString({ message: 'Họ tên phải là chuỗi' })
  @Length(1, 100, { message: 'Họ tên phải dài 1–100 ký tự' })
  full_name: string;

  @ApiPropertyOptional({ nullable: true, example: '7A' })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(trimString)
  @IsString()
  @MaxLength(100, { message: 'Lớp tối đa 100 ký tự' })
  class_name?: string | null;

  @ApiPropertyOptional({ nullable: true, example: 'Tiếng Anh mất gốc' })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(trimString)
  @IsString()
  @MaxLength(150, { message: 'Môn học tối đa 150 ký tự' })
  subject?: string | null;

  @ApiPropertyOptional({ nullable: true, example: '2026-12-01' })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @IsDateString({}, { message: 'Ngày bắt đầu phải theo định dạng YYYY-MM-DD' })
  start_date?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(trimString)
  @IsString()
  @MaxLength(32)
  @Matches(PHONE_REGEX, { message: 'Số điện thoại học sinh không hợp lệ' })
  student_phone?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(normalizeEmail)
  @IsEmail({}, { message: 'Email học sinh không hợp lệ' })
  @MaxLength(254)
  student_email?: string | null;

  @ApiPropertyOptional({ nullable: true, example: 'Chị Hương' })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(trimString)
  @IsString()
  @MaxLength(100, { message: 'Tên phụ huynh tối đa 100 ký tự' })
  guardian_name?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(trimString)
  @IsString()
  @MaxLength(32)
  @Matches(PHONE_REGEX, { message: 'Số điện thoại phụ huynh không hợp lệ' })
  guardian_phone?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(normalizeEmail)
  @IsEmail({}, { message: 'Email phụ huynh không hợp lệ' })
  @MaxLength(254)
  guardian_email?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(trimString)
  @IsString()
  @MaxLength(2000, { message: 'Ghi chú tối đa 2000 ký tự' })
  notes?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(trimString)
  @IsString({ message: 'Đường dẫn ảnh đại diện phải là chuỗi' })
  @MaxLength(2048, { message: 'Đường dẫn ảnh đại diện tối đa 2048 ký tự' })
  @IsUrl(
    { protocols: ['http', 'https'], require_protocol: true, require_tld: false },
    { message: 'Đường dẫn ảnh đại diện không hợp lệ' },
  )
  avatar_url?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(trimString)
  @IsString({ message: 'Khóa ảnh đại diện phải là chuỗi' })
  @MaxLength(512, { message: 'Khóa ảnh đại diện tối đa 512 ký tự' })
  avatar_key?: string | null;

  @ApiPropertyOptional({ type: InitialFeeDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => InitialFeeDto)
  initial_fee?: InitialFeeDto;
}

export class UpdateStudentDto {
  @ApiPropertyOptional({ example: 'Nguyễn Minh An' })
  @ValidateIf((_o, v) => v !== undefined)
  @Transform(trimString)
  @IsString()
  @Length(1, 100, { message: 'Họ tên phải dài 1–100 ký tự' })
  full_name?: string;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(trimString)
  @IsString()
  @MaxLength(100)
  class_name?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(trimString)
  @IsString()
  @MaxLength(150)
  subject?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @IsDateString({}, { message: 'Ngày bắt đầu phải theo định dạng YYYY-MM-DD' })
  start_date?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(trimString)
  @IsString()
  @MaxLength(32)
  @Matches(PHONE_REGEX, { message: 'Số điện thoại học sinh không hợp lệ' })
  student_phone?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(normalizeEmail)
  @IsEmail({}, { message: 'Email học sinh không hợp lệ' })
  @MaxLength(254)
  student_email?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(trimString)
  @IsString()
  @MaxLength(100)
  guardian_name?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(trimString)
  @IsString()
  @MaxLength(32)
  @Matches(PHONE_REGEX, { message: 'Số điện thoại phụ huynh không hợp lệ' })
  guardian_phone?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(normalizeEmail)
  @IsEmail({}, { message: 'Email phụ huynh không hợp lệ' })
  @MaxLength(254)
  guardian_email?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(trimString)
  @IsString()
  @MaxLength(2000)
  notes?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(trimString)
  @IsString({ message: 'Đường dẫn ảnh đại diện phải là chuỗi' })
  @MaxLength(2048, { message: 'Đường dẫn ảnh đại diện tối đa 2048 ký tự' })
  @IsUrl(
    { protocols: ['http', 'https'], require_protocol: true, require_tld: false },
    { message: 'Đường dẫn ảnh đại diện không hợp lệ' },
  )
  avatar_url?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(trimString)
  @IsString({ message: 'Khóa ảnh đại diện phải là chuỗi' })
  @MaxLength(512, { message: 'Khóa ảnh đại diện tối đa 512 ký tự' })
  avatar_key?: string | null;

  @ApiProperty({ example: 1 })
  @IsInt({ message: 'row_version phải là số nguyên' })
  @Min(1, { message: 'row_version phải >= 1' })
  row_version: number;
}

export class CreateStudentStatusDto {
  @ApiProperty({ enum: StudentStatus, example: StudentStatus.PAUSED })
  @IsEnum(StudentStatus, { message: 'Trạng thái học sinh không hợp lệ' })
  status: StudentStatus;

  @ApiProperty({ example: '2026-12-15' })
  @IsDateString({}, { message: 'Ngày hiệu lực phải theo định dạng YYYY-MM-DD' })
  effective_from: string;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(trimString)
  @IsString()
  @MaxLength(500, { message: 'Lý do tối đa 500 ký tự' })
  reason?: string | null;

  @ApiProperty({ example: 1 })
  @IsInt({ message: 'row_version phải là số nguyên' })
  @Min(1, { message: 'row_version phải >= 1' })
  row_version: number;
}

export class CreateStudentFeeRateDto {
  @ApiProperty({ example: 220000 })
  @IsInt({ message: 'Mức học phí phải là số nguyên VND' })
  @Min(0, { message: 'Mức học phí tối thiểu là 0' })
  @Max(100_000_000, { message: 'Mức học phí tối đa 100.000.000 đ' })
  amount: number;

  @ApiProperty({ example: '2026-12-15' })
  @IsDateString({}, { message: 'Ngày hiệu lực phải theo định dạng YYYY-MM-DD' })
  valid_from: string;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(trimString)
  @IsString()
  @MaxLength(500, { message: 'Lý do tối đa 500 ký tự' })
  reason?: string | null;

  @ApiProperty({ example: 1 })
  @IsInt({ message: 'row_version phải là số nguyên' })
  @Min(1, { message: 'row_version phải >= 1' })
  row_version: number;
}

export class MonthlySheetQueryDto {
  @ApiProperty({ example: 2026 })
  @Type(() => Number)
  @IsInt({ message: 'Năm phải là số nguyên' })
  @Min(2000)
  @Max(2100)
  year: number;

  @ApiProperty({ example: 11 })
  @Type(() => Number)
  @IsInt({ message: 'Tháng phải là số nguyên từ 1 đến 12' })
  @Min(1)
  @Max(12)
  month: number;
}

export class UpsertDailyNoteDto {
  @ApiProperty({ example: '2026-11-13' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'Ngày ghi chú phải theo định dạng YYYY-MM-DD',
  })
  note_date: string;

  @ApiPropertyOptional({ nullable: true, example: 'Bài thi giữa kì: 8.25 điểm' })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(trimString)
  @IsString()
  @MaxLength(2000, { message: 'Ghi chú tối đa 2000 ký tự' })
  note?: string | null;
}

export class SendMonthlySheetEmailDto extends MonthlySheetQueryDto {
  @ApiPropertyOptional({ nullable: true, example: 'phuhuynh@example.com' })
  @ValidateIf((_o, v) => v !== undefined && v !== null && v !== '')
  @Transform(normalizeEmail)
  @IsEmail({}, { message: 'Email người nhận không hợp lệ' })
  @MaxLength(254)
  recipient_email?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(trimString)
  @IsString()
  @MaxLength(1000, { message: 'Lời nhắn tối đa 1000 ký tự' })
  custom_message?: string | null;
}
