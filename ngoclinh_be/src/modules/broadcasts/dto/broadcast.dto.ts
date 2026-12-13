import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsIn,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  Length,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { trimString } from '../../../common/utils/string.util';

export class CreateBroadcastDto {
  @ApiProperty({ enum: ['fun', 'formal'] })
  @IsIn(['fun', 'formal'])
  tone: 'fun' | 'formal';

  @ApiProperty({ enum: ['info', 'cheer', 'warning'] })
  @IsIn(['info', 'cheer', 'warning'])
  kind: 'info' | 'cheer' | 'warning';

  @ApiProperty({ enum: ['BLOCKING', 'DISMISSIBLE'] })
  @IsIn(['BLOCKING', 'DISMISSIBLE'])
  blocking_mode: 'BLOCKING' | 'DISMISSIBLE';

  @ApiProperty({ enum: ['ALL_TUTORS', 'SELECTED'] })
  @IsIn(['ALL_TUTORS', 'SELECTED'])
  target_scope: 'ALL_TUTORS' | 'SELECTED';

  @ApiPropertyOptional({ enum: ['POPUP', 'MINI_MARQUEE'] })
  @IsOptional()
  @IsIn(['POPUP', 'MINI_MARQUEE'])
  display_style?: 'POPUP' | 'MINI_MARQUEE';

  @ApiPropertyOptional({
    enum: [
      'LEFT_TO_RIGHT',
      'RIGHT_TO_LEFT',
      'TOP_TO_BOTTOM',
      'BOTTOM_TO_TOP',
    ],
  })
  @IsOptional()
  @IsIn([
    'LEFT_TO_RIGHT',
    'RIGHT_TO_LEFT',
    'TOP_TO_BOTTOM',
    'BOTTOM_TO_TOP',
  ])
  motion_direction?:
    | 'LEFT_TO_RIGHT'
    | 'RIGHT_TO_LEFT'
    | 'TOP_TO_BOTTOM'
    | 'BOTTOM_TO_TOP';

  @ApiPropertyOptional({ type: [String] })
  @ValidateIf((o: CreateBroadcastDto) => o.target_scope === 'SELECTED')
  @IsArray({ message: 'Danh sách người nhận phải là mảng' })
  @ArrayUnique()
  @IsUUID(undefined, { each: true, message: 'ID người nhận không hợp lệ' })
  recipient_ids?: string[];

  @ApiProperty()
  @Transform(trimString)
  @IsString()
  @Length(1, 60, { message: 'Người gửi dài 1–60 ký tự' })
  sender_name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(80)
  sender_role?: string;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(trimString)
  @IsString()
  @MaxLength(2048)
  sender_avatar_url?: string | null;

  @ApiProperty()
  @Transform(trimString)
  @IsString()
  @Length(1, 120, { message: 'Tiêu đề dài 1–120 ký tự' })
  title: string;

  @ApiProperty()
  @Transform(trimString)
  @IsString()
  @Length(1, 1500, { message: 'Nội dung dài 1–1500 ký tự' })
  message: string;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(trimString)
  @IsString()
  @MaxLength(100)
  signature?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null && v !== '')
  @Transform(trimString)
  @IsString()
  @MaxLength(2048)
  @IsUrl(
    { protocols: ['http', 'https'], require_protocol: true, require_tld: false },
    { message: 'Đường dẫn ảnh không hợp lệ' },
  )
  image_url?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @ValidateIf((_o, v) => v !== undefined && v !== null)
  @Transform(trimString)
  @IsString()
  @MaxLength(512)
  image_key?: string | null;
}

export class ToggleBroadcastStatusDto {
  @ApiProperty()
  @IsBoolean()
  is_active: boolean;
}
