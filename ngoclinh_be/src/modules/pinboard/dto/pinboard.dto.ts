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
export const PINBOARD_MUSIC_STYLES = [
  'cassette',
  'vinyl',
  'music_box',
  'radio',
] as const;

export const PINBOARD_BOTANICAL_TAPES = [
  'washi_beige',
  'washi_pink',
  'washi_mint',
  'kraft_cross',
  'twine_tie',
  'wax_seal',
  'none',
] as const;

export const PINBOARD_STAMPS = [
  'love_mail',
  'air_post',
  'cherry_blossom',
  'sakura_cat',
  'coffee_time',
  'starry_night',
  'moon_phase',
  'rainbow_day',
  'study_hard',
  'book_club',
  'daisy_garden',
  'rose_letter',
  'lavender_hill',
  'sunny_day',
  'ocean_wave',
  'mountain_peak',
  'lighthouse',
  'vintage_camera',
  'music_note',
  'heart_seal',
  'golden_crown',
  'graduation_cap',
  'clover_luck',
  'autumn_leaf',
  'tea_party',
  'bakery_cake',
  'butterfly',
  'city_tram',
  'post_owl',
  'thank_you',
] as const;

export const PINBOARD_BOTANICALS = [
  'lavender',
  'rose',
  'daisy',
  'sunflower',
  'sakura',
  'babys_breath',
  'chamomile',
  'tulip',
  'hydrangea',
  'lotus',
  'eucalyptus',
  'fern',
  'ginkgo',
  'maple',
  'olive',
  'monstera',
  'clover',
  'wheat',
  'pine',
  'bouquet',
] as const;

export const PINBOARD_ENVELOPE_STYLES = [
  'love',
  'classic',
  'pastel',
  'floral',
  'airmail',
  'secret',
] as const;
export const PINBOARD_ENVELOPE_SEALS = [
  'wax',
  'ribbon',
  'stamp',
  'flower',
  'twine',
  'heart_clip',
] as const;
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
    'envelope',
    'calendar',
    'botanical',
    'stamp',
    'music',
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
    | 'envelope'
    | 'calendar'
    | 'botanical'
    | 'stamp'
    | 'music'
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
    'heart',
    'moon',
    'rainbow',
    'pencil',
    'graduation',
    'clock',
    'gift',
    'camera',
    'music',
    'trophy',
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
    | 'flower'
    | 'heart'
    | 'moon'
    | 'rainbow'
    | 'pencil'
    | 'graduation'
    | 'clock'
    | 'gift'
    | 'camera'
    | 'music'
    | 'trophy';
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
  @IsOptional()
  @IsIn(PINBOARD_ENVELOPE_STYLES)
  envelope_style?: (typeof PINBOARD_ENVELOPE_STYLES)[number];
  @IsOptional()
  @IsIn(PINBOARD_ENVELOPE_SEALS)
  envelope_seal?: (typeof PINBOARD_ENVELOPE_SEALS)[number];
  @IsOptional()
  @Matches(/^#[a-f0-9]{6}$/i)
  letter_paper_color?: string;
  @IsOptional()
  @IsBoolean()
  letter_sealed?: boolean;
  @IsOptional()
  @IsIn(PINBOARD_BOTANICALS)
  botanical_kind?: (typeof PINBOARD_BOTANICALS)[number];
  @IsOptional()
  @IsIn(PINBOARD_BOTANICAL_TAPES)
  botanical_tape?: (typeof PINBOARD_BOTANICAL_TAPES)[number];
  @IsOptional()
  @IsIn(PINBOARD_STAMPS)
  stamp_kind?: (typeof PINBOARD_STAMPS)[number];
  @IsOptional()
  @IsIn(PINBOARD_MUSIC_STYLES)
  music_style?: (typeof PINBOARD_MUSIC_STYLES)[number];
  @IsOptional()
  @IsString()
  @MaxLength(2048)
  audio_url?: string;
  @IsOptional()
  @IsUUID('4')
  audio_id?: string | null;
  @IsOptional()
  @IsString()
  @MaxLength(160)
  audio_name?: string;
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
export const PINBOARD_CONNECTION_STYLES = [
  'classic_red',
  'pastel_yarn',
  'vintage_rope',
  'ribbon',
  'dashed',
  'led',
  'arrow',
] as const;

export class PinboardConnectionDto {
  @IsUUID('4') id: string;
  @IsUUID('4') from_id: string;
  @IsUUID('4') to_id: string;
  @IsIn(PINBOARD_CONNECTION_STYLES)
  style: (typeof PINBOARD_CONNECTION_STYLES)[number];
  @Matches(/^#[a-f0-9]{6}$/i) color: string;
  @IsNumber({ allowNaN: false, allowInfinity: false })
  @Min(1)
  @Max(12)
  width: number;
  @IsNumber({ allowNaN: false, allowInfinity: false })
  @Min(-180)
  @Max(180)
  curve: number;
  @IsOptional()
  @IsString()
  @MaxLength(120)
  label?: string;
}

export class PinboardDataDto {
  @IsIn([
    'dots',
    'white',
    'grid',
    'grid_white',
    'lined_cream',
    'cork',
    'kraft',
    'linen',
    'wood',
    'mint',
    'pink',
    'lavender',
    'butter',
    'sky',
    'gingham',
    'chalkboard',
  ])
  bg: string;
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
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(300)
  @ArrayUnique((c: PinboardConnectionDto) => c.id)
  @ValidateNested({ each: true })
  @Type(() => PinboardConnectionDto)
  connections?: PinboardConnectionDto[];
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
