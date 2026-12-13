import {
  ApiProperty,
  ApiPropertyOptional,
  OmitType,
  PartialType,
} from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { PaginationQueryDto } from '../../../../common/dto/pagination-query.dto';
import { trimString } from '../../../../common/utils/string.util';
import {
  TaskCategory,
  TaskDueKind,
  TaskPriority,
  TaskReminderKind,
  TaskStatus,
} from '../../constants/tasks.constant';

export class TaskChecklistInput {
  @ApiPropertyOptional() @IsOptional() @IsUUID('4') id?: string;
  @ApiProperty()
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  content: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() is_done?: boolean;
}

export class TaskReminderInput {
  @ApiProperty({ enum: TaskReminderKind })
  @IsEnum(TaskReminderKind)
  kind: TaskReminderKind;
  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(525600)
  offset_minutes?: number;
  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString({ strict: true })
  @Matches(/(?:Z|[+-]\d{2}:\d{2})$/)
  remind_at?: string;
}

export class CreateTaskDto {
  @ApiProperty() @IsUUID('4') request_key: string;
  @ApiProperty()
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  title: string;
  @ApiPropertyOptional()
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(3000)
  description?: string;
  @ApiPropertyOptional({ enum: TaskStatus })
  @IsOptional()
  @IsIn([TaskStatus.TODO, TaskStatus.IN_PROGRESS])
  status?: TaskStatus;
  @ApiPropertyOptional({ enum: TaskPriority })
  @IsOptional()
  @IsEnum(TaskPriority)
  priority?: TaskPriority;
  @ApiPropertyOptional({ enum: TaskCategory })
  @IsOptional()
  @IsEnum(TaskCategory)
  category?: TaskCategory;
  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString({ strict: true })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  start_date?: string | null;
  @ApiPropertyOptional({ enum: TaskDueKind })
  @IsOptional()
  @IsEnum(TaskDueKind)
  due_kind?: TaskDueKind;
  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString({ strict: true })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  due_date?: string | null;
  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString({ strict: true })
  @Matches(/(?:Z|[+-]\d{2}:\d{2})$/)
  due_at?: string | null;
  @ApiPropertyOptional() @IsOptional() @IsUUID('4') student_id?: string | null;
  @ApiPropertyOptional() @IsOptional() @IsUUID('4') lesson_id?: string | null;
  @ApiPropertyOptional({ type: [TaskChecklistInput] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => TaskChecklistInput)
  checklist?: TaskChecklistInput[];
  @ApiPropertyOptional({ type: [TaskReminderInput] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(5)
  @ValidateNested({ each: true })
  @Type(() => TaskReminderInput)
  reminders?: TaskReminderInput[];
  @ApiPropertyOptional() @IsOptional() @IsBoolean() allow_past_due?: boolean;
}

export class UpdateTaskDto extends PartialType(
  OmitType(CreateTaskDto, ['request_key', 'status'] as const),
) {
  @ApiProperty() @IsInt() @Min(1) row_version: number;
}
export class TaskVersionDto {
  @ApiProperty() @IsInt() @Min(1) row_version: number;
}
export class TaskStatusDto extends TaskVersionDto {
  @ApiProperty({ enum: TaskStatus }) @IsEnum(TaskStatus) status: TaskStatus;
  @ApiPropertyOptional()
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(1000)
  reason?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  confirm_incomplete?: boolean;
}
export class DeleteTaskDto extends TaskVersionDto {
  @ApiProperty() @IsBoolean() confirmed: boolean;
}
export class TaskChecklistDto extends TaskVersionDto {
  @ApiProperty({ type: [TaskChecklistInput] })
  @IsArray()
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => TaskChecklistInput)
  items: TaskChecklistInput[];
}
export class TaskRemindersDto extends TaskVersionDto {
  @ApiProperty({ type: [TaskReminderInput] })
  @IsArray()
  @ArrayMaxSize(5)
  @ValidateNested({ each: true })
  @Type(() => TaskReminderInput)
  reminders: TaskReminderInput[];
}

export class TaskQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(150)
  q?: string;
  @ApiPropertyOptional({ enum: TaskStatus })
  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;
  @ApiPropertyOptional({ enum: TaskPriority })
  @IsOptional()
  @IsEnum(TaskPriority)
  priority?: TaskPriority;
  @ApiPropertyOptional({ enum: TaskCategory })
  @IsOptional()
  @IsEnum(TaskCategory)
  category?: TaskCategory;
  @ApiPropertyOptional() @IsOptional() @IsUUID('4') student_id?: string;
  @ApiPropertyOptional() @IsOptional() @IsIn(['MANUAL', 'SYSTEM']) source?:
    | 'MANUAL'
    | 'SYSTEM';
  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString({ strict: true })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  from?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString({ strict: true })
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  to?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsIn(['overdue', 'today', 'upcoming', 'undated'])
  scope?: 'overdue' | 'today' | 'upcoming' | 'undated';
  @ApiPropertyOptional()
  @IsOptional()
  @IsIn(['priority', 'due_at', 'created_at', 'title'])
  sort?: 'priority' | 'due_at' | 'created_at' | 'title';
  @ApiPropertyOptional() @IsOptional() @IsIn(['ASC', 'DESC']) order?:
    | 'ASC'
    | 'DESC';
}
