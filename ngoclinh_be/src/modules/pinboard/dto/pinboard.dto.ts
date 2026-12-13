import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
export const PINBOARD_PHOTO_FRAMES = [
  'classic',
  'cream',
  'blush',
  'mint',
  'lavender',
  'sky',
  'floral',
  'daisy',
  'dots-pink',
  'dots-gold',
  'gingham-pink',
  'gingham-blue',
  'stripe-pastel',
  'hearts',
  'stars',
  'kraft',
  'grid-note',
  'terrazzo',
  'midnight',
  'film',
];
export const PINBOARD_ATTACHMENTS = [
  'tape',
  'stripe',
  'dots',
  'plaid',
  'kraft',
  'clear',
  'corners',
  'pin',
  'bow',
  'clip',
  'binder',
  'heart',
  'star',
  'magnet',
  'woodclip',
  'none',
];
export class PinboardCheckDto {
  @IsString() @MaxLength(200) text: string;
  @IsBoolean() done: boolean;
}
export class PinboardItemDto {
  @IsUUID('4') id: string;
  @IsIn([
    'note',
    'list',
    'photo',
    'art',
    'event',
    'goal',
    'quote',
    'habit',
    'string',
    'reminder',
    'student_note',
    'session_pin',
    'debt_pin',
    'task_pin',
  ])
  type:
    | 'note'
    | 'list'
    | 'photo'
    | 'art'
    | 'event'
    | 'goal'
    | 'quote'
    | 'habit'
    | 'string'
    | 'reminder'
    | 'student_note'
    | 'session_pin'
    | 'debt_pin'
    | 'task_pin';
  @IsNumber({ allowNaN: false, allowInfinity: false })
  @Min(0)
  @Max(10000)
  x: number;
  @IsNumber({ allowNaN: false, allowInfinity: false })
  @Min(0)
  @Max(10000)
  y: number;
  @IsNumber({ allowNaN: false, allowInfinity: false })
  @Min(145)
  @Max(1080)
  w: number;
  @IsNumber({ allowNaN: false, allowInfinity: false })
  @Min(36)
  @Max(650)
  h: number;
  @IsNumber({ allowNaN: false, allowInfinity: false })
  @Min(-30)
  @Max(30)
  rot: number;
  @Matches(/^#[a-f0-9]{6}$/i) color: string;
  @Matches(/^#[a-f0-9]{6}$/i) attColor: string;
  @IsIn(PINBOARD_ATTACHMENTS) attachment: string;
  @IsIn([
    'plain',
    'lined',
    'grid',
    'torn',
    'punched',
    'heart',
    'cloud',
    'scroll',
    'bookmark',
    'bubble',
    'envelope',
  ])
  paper: string;
  @IsIn(['normal', 'hand']) font: string;
  @IsString() @MaxLength(100) title: string;
  @IsString() @MaxLength(2000) text: string;
  @IsString() @MaxLength(80) date: string;
  @IsString() @MaxLength(160) caption: string;
  @IsString() @MaxLength(2048) image: string;
  @IsOptional()
  @IsIn(PINBOARD_PHOTO_FRAMES)
  photo_frame?: string;
  @IsOptional() @IsUUID('4') image_id?: string | null;
  @IsOptional()
  @IsIn([
    '404',
    'empty',
    'search',
    'bell',
    'error',
    'cat',
    'coffee',
    'star',
    'book',
    'flower',
  ])
  art?:
    | '404'
    | 'empty'
    | 'search'
    | 'bell'
    | 'error'
    | 'cat'
    | 'coffee'
    | 'star'
    | 'book'
    | 'flower';
  @IsArray()
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => PinboardCheckDto)
  checks: PinboardCheckDto[];
  @IsOptional()
  @IsString()
  @MaxLength(20)
  event_date?: string;
  @IsOptional()
  @IsNumber({ allowNaN: false, allowInfinity: false })
  @Min(0)
  @Max(100000)
  goal_current?: number;
  @IsOptional()
  @IsNumber({ allowNaN: false, allowInfinity: false })
  @Min(1)
  @Max(100000)
  goal_target?: number;
  @IsOptional()
  @IsString()
  @MaxLength(30)
  goal_unit?: string;
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(7)
  @IsBoolean({ each: true })
  habit_days?: boolean[];
  @IsOptional()
  @IsIn(['rope', 'ribbon', 'led', 'bunting', 'vine', 'hearts'])
  string_style?: 'rope' | 'ribbon' | 'led' | 'bunting' | 'vine' | 'hearts';
  @IsOptional()
  @IsIn(['straight', 'sag'])
  string_curve?: 'straight' | 'sag';
  @IsOptional()
  @IsUUID('4')
  parent_string_id?: string | null;
  @IsOptional()
  @IsString()
  @MaxLength(32)
  remind_at?: string;
  @IsOptional()
  @IsIn(['none', 'daily', 'weekly', 'monthly'])
  repeat_rule?: 'none' | 'daily' | 'weekly' | 'monthly';
  @IsOptional()
  @IsUUID('4')
  student_id?: string | null;
  @IsOptional()
  @IsUUID('4')
  lesson_id?: string | null;
  @IsOptional()
  @IsUUID('4')
  task_id?: string | null;
}
export class PinboardPointDto {
  @IsNumber({ allowNaN: false, allowInfinity: false })
  @Min(0)
  @Max(10000)
  x: number;
  @IsNumber({ allowNaN: false, allowInfinity: false })
  @Min(0)
  @Max(10000)
  y: number;
}
export class PinboardStrokeDto {
  @IsUUID('4') id: string;
  @IsIn(['pen', 'highlighter', 'arrow', 'rect', 'circle'])
  tool: 'pen' | 'highlighter' | 'arrow' | 'rect' | 'circle';
  @Matches(/^#[a-f0-9]{6}$/i) color: string;
  @IsNumber({ allowNaN: false, allowInfinity: false })
  @Min(1)
  @Max(40)
  width: number;
  @IsArray()
  @ArrayMaxSize(500)
  @ValidateNested({ each: true })
  @Type(() => PinboardPointDto)
  points: PinboardPointDto[];
}
export class PinboardDataDto {
  @IsIn(['dots', 'white', 'grid', 'cork', 'mint', 'pink']) bg: string;
  @IsArray()
  @ArrayMaxSize(150)
  @ArrayUnique((i: PinboardItemDto) => i.id)
  @ValidateNested({ each: true })
  @Type(() => PinboardItemDto)
  items: PinboardItemDto[];
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(300)
  @ValidateNested({ each: true })
  @Type(() => PinboardStrokeDto)
  strokes?: PinboardStrokeDto[];
}
export class SavePinboardDto {
  @IsOptional() @IsUUID('4') board_id?: string;
  @IsInt() @Min(0) @Max(2147483646) row_version: number;
  @IsUUID('4') request_id: string;
  @IsObject()
  @ValidateNested()
  @Type(() => PinboardDataDto)
  board: PinboardDataDto;
}
export class CreatePinboardDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  title?: string;
}
export class RenamePinboardDto {
  @IsString()
  @MaxLength(120)
  title: string;
}
