import { Transform } from "class-transformer";
import {
  IsEmail,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Length,
  MaxLength,
  Min,
} from "class-validator";
import { PaginationQueryDto } from "../../../common/dto/pagination-query.dto";
import { FeedbackCategory, FeedbackStatus } from "../feedback.constant";

const trim = ({ value }: { value: unknown }) =>
  typeof value === "string" ? value.trim() : value;

export class CreateFeedbackDto {
  @IsUUID("4") request_id: string;
  @IsEnum(FeedbackCategory) category: FeedbackCategory;
  @Transform(trim) @IsString() @Length(3, 120) title: string;
  @Transform(trim) @IsString() @Length(10, 3000) content: string;
  @IsOptional()
  @Transform(trim)
  @IsString()
  @Length(1, 100)
  sender_name?: string;
  @IsOptional()
  @Transform(trim)
  @IsEmail()
  @MaxLength(254)
  sender_email?: string;
  @IsOptional() @IsString() @MaxLength(200) website?: string;
}

export class FeedbackQueryDto extends PaginationQueryDto {
  @IsOptional() @IsEnum(FeedbackCategory) category?: FeedbackCategory;
  @IsOptional() @IsEnum(FeedbackStatus) status?: FeedbackStatus;
  @IsOptional() @Transform(trim) @IsString() @MaxLength(120) q?: string;
}

export class UpdateFeedbackDto {
  @IsEnum(FeedbackStatus) status: FeedbackStatus;
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(3000)
  admin_note?: string;
  @IsInt() @Min(1) row_version: number;
}
