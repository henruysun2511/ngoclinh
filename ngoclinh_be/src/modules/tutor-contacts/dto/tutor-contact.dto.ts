import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import type { TutorContactStatus } from '../entities/tutor-contact.entity';

export const TUTOR_CONTACT_STATUSES = [
  'NEW',
  'CONTACTED',
  'ARCHIVED',
] as const;

export class CreateTutorContactDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(80)
  slug?: string;

  @ApiProperty({ example: 'Nguyễn Minh Anh' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  sender_name: string;

  @ApiProperty({ example: '0901234567' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  contact_info: string;

  @ApiPropertyOptional({ example: 'Tiếng Trung / HSK' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  subject?: string;

  @ApiPropertyOptional({ example: 'HSK 1–2' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  target?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(1500)
  note?: string;
}

export class UpdateTutorContactDto {
  @ApiProperty({ enum: TUTOR_CONTACT_STATUSES })
  @IsIn(TUTOR_CONTACT_STATUSES)
  status: TutorContactStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(1500)
  tutor_note?: string;
}

export class TutorContactQueryDto {
  @ApiPropertyOptional({ enum: TUTOR_CONTACT_STATUSES })
  @IsOptional()
  @IsIn(TUTOR_CONTACT_STATUSES)
  status?: TutorContactStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ default: 15 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number = 15;
}
