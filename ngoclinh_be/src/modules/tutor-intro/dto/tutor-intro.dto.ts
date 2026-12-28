import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class SaveTutorIntroDto {
  @ApiProperty({ example: 'ngoc-linh' })
  @IsString()
  @MinLength(3)
  @MaxLength(80)
  slug: string;

  @ApiProperty({ default: false })
  @IsBoolean()
  is_published: boolean;

  @ApiProperty({
    description: 'Cấu hình toàn bộ các mục trên trang giới thiệu gia sư',
  })
  @IsObject()
  landing_config: Record<string, unknown>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  row_version?: number;
}
