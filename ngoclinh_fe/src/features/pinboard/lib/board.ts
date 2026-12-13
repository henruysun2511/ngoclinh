import { z } from 'zod';

export const colors = [
  '#fff0a9',
  '#fbd3e8',
  '#d6eee0',
  '#dbe9ff',
  '#e9dcfa',
  '#ffdec7',
  '#f9f1dd',
  '#ffffff',
  '#e6e4ed',
  '#f6c7c4',
  '#bfecea',
];
export const attachmentColors = [
  '#e88ec6',
  '#f6c964',
  '#76bdab',
  '#8d9de1',
  '#c69ce5',
  '#cc817a',
  '#c4a17d',
  '#777287',
  '#f4f0e5',
  '#9bd9d9',
  '#f3b3a2',
];
export const backgrounds = {
  dots: 'Kem chấm bi',
  white: 'Whiteboard',
  grid: 'Giấy ô ly',
  cork: 'Bảng bần',
  mint: 'Xanh mint',
  pink: 'Hồng phấn',
};
export const paperStyles = {
  plain: 'Sticky note',
  lined: 'Kẻ dòng',
  grid: 'Ô ly',
  torn: 'Giấy mép xé',
  punched: 'Giấy đục lỗ',
  heart: 'Giấy trái tim',
  cloud: 'Giấy đám mây',
  scroll: 'Giấy cuộn',
  bookmark: 'Thẻ đánh dấu',
  bubble: 'Bong bóng thoại',
  envelope: 'Phong bì bí mật',
} as const;
export const photoFrames = {
  classic: 'Trắng cổ điển',
  cream: 'Kem bơ',
  blush: 'Hồng phấn',
  mint: 'Xanh bạc hà',
  lavender: 'Tím oải hương',
  sky: 'Xanh trời',
  floral: 'Hoa nhí hồng',
  daisy: 'Hoa cúc vàng',
  'dots-pink': 'Chấm bi hồng',
  'dots-gold': 'Chấm bi vàng',
  'gingham-pink': 'Caro hồng',
  'gingham-blue': 'Caro xanh',
  'stripe-pastel': 'Sọc pastel',
  hearts: 'Trái tim nhỏ',
  stars: 'Sao lấp lánh',
  kraft: 'Giấy Kraft',
  'grid-note': 'Giấy ô ly',
  terrazzo: 'Đá Terrazzo',
  midnight: 'Đêm sao',
  film: 'Cuộn phim',
} as const;
export type PhotoFrameId = keyof typeof photoFrames;
export const stateArts = {
  '404': 'Tờ giấy 404',
  empty: 'Hộp trống',
  search: 'Kính lúp',
  bell: 'Chuông nhắc',
  error: 'Cảnh báo',
  cat: 'Mèo dễ thương',
  coffee: 'Tách cà phê',
  star: 'Ngôi sao cười',
  book: 'Sổ tay mở',
  flower: 'Bông hoa nhỏ',
} as const;
export type StateArtId = keyof typeof stateArts;
export const repeatRules = {
  none: 'Một lần',
  daily: 'Hằng ngày',
  weekly: 'Hằng tuần',
  monthly: 'Hằng tháng',
} as const;
export type RepeatRuleId = keyof typeof repeatRules;
export const stringStyles = {
  rope: 'Dây thừng xoắn',
  ribbon: 'Dây ruy băng nơ',
  led: 'Dây đèn LED',
  bunting: 'Dây cờ tam giác',
  vine: 'Dây lá xanh',
  hearts: 'Dây trái tim',
} as const;
export type StringStyleId = keyof typeof stringStyles;
export const stringCurves = {
  sag: 'Dây võng',
  straight: 'Dây ngang',
} as const;
export type StringCurveId = keyof typeof stringCurves;
export const attachments = {
  tape: 'Băng trơn',
  stripe: 'Kẻ chéo',
  dots: 'Chấm bi',
  plaid: 'Caro',
  kraft: 'Kraft',
  clear: 'Trong',
  corners: 'Hai góc',
  pin: 'Ghim',
  bow: 'Nơ',
  clip: 'Kẹp giấy',
  binder: 'Kẹp bướm',
  heart: 'Tim',
  star: 'Sao',
  magnet: 'Nam châm',
  woodclip: 'Kẹp gỗ',
  none: 'Không',
};
export const BOARD_MIN_W = 1120;
export const BOARD_MIN_H = 790;
export const BOARD_MAX_W = 10000;
export const BOARD_MAX_H = 10000;
export const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, n));
const color = z.string().regex(/^#[0-9a-f]{6}$/i);
const itemSchema = z.object({
  id: z.uuid(),
  type: z.enum([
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
  ]),
  x: z.number().finite().min(0).max(BOARD_MAX_W),
  y: z.number().finite().min(0).max(BOARD_MAX_H),
  w: z.number().finite().min(145).max(1080),
  h: z.number().finite().min(36).max(650),
  rot: z.number().finite().min(-30).max(30),
  color,
  attColor: color,
  attachment: z.enum(
    Object.keys(attachments) as [
      keyof typeof attachments,
      ...(keyof typeof attachments)[],
    ],
  ),
  paper: z.enum(
    Object.keys(paperStyles) as [
      keyof typeof paperStyles,
      ...(keyof typeof paperStyles)[],
    ],
  ),
  art: z
    .enum([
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
    .optional(),
  font: z.enum(['normal', 'hand']),
  title: z.string().max(100),
  text: z.string().max(2000),
  date: z.string().max(80),
  checks: z
    .array(z.object({ text: z.string().max(200), done: z.boolean() }))
    .max(30),
  image: z
    .string()
    .max(2500000)
    .refine(
      (s) =>
        s === '' ||
        /^https?:\/\//i.test(s) ||
        /^data:image\/(jpeg|png|webp);base64,[a-z0-9+/=\s]+$/i.test(s),
      'Ảnh trong bản sao không hợp lệ',
    ),
  image_id: z.uuid().nullable().optional(),
  photo_frame: z
    .enum(
      Object.keys(photoFrames) as [PhotoFrameId, ...PhotoFrameId[]],
    )
    .optional(),
  caption: z.string().max(160),
  event_date: z.string().max(20).optional(),
  goal_current: z.number().finite().min(0).max(100000).optional(),
  goal_target: z.number().finite().min(1).max(100000).optional(),
  goal_unit: z.string().max(30).optional(),
  habit_days: z.array(z.boolean()).max(7).optional(),
  string_style: z
    .enum(['rope', 'ribbon', 'led', 'bunting', 'vine', 'hearts'])
    .optional(),
  string_curve: z.enum(['straight', 'sag']).optional(),
  parent_string_id: z.uuid().nullable().optional(),
  remind_at: z.string().max(32).optional(),
  repeat_rule: z.enum(['none', 'daily', 'weekly', 'monthly']).optional(),
  student_id: z.uuid().nullable().optional(),
  lesson_id: z.uuid().nullable().optional(),
  task_id: z.uuid().nullable().optional(),
});
export type BoardItem = z.infer<typeof itemSchema>;
export const strokeColors = [
  '#2d2540',
  '#e63950',
  '#e88ec6',
  '#c9468f',
  '#f6c964',
  '#76bdab',
  '#69dfe1',
  '#8d9de1',
  '#c69ce5',
  '#d97742',
  '#c4a17d',
  '#ffffff',
] as const;
const pointSchema = z.object({
  x: z.number().finite().min(0).max(BOARD_MAX_W),
  y: z.number().finite().min(0).max(BOARD_MAX_H),
});
const strokeSchema = z.object({
  id: z.uuid(),
  tool: z.enum(['pen', 'highlighter', 'arrow', 'rect', 'circle']),
  color,
  width: z.number().finite().min(1).max(40),
  points: z.array(pointSchema).min(1).max(500),
});
export type BoardStroke = z.infer<typeof strokeSchema>;
export const boardSchema = z
  .object({
    bg: z.enum(['dots', 'white', 'grid', 'cork', 'mint', 'pink']),
    items: z.array(itemSchema).max(150),
    strokes: z.array(strokeSchema).max(300).optional(),
  })
  .superRefine((board, ctx) => {
    if (new Set(board.items.map((i) => i.id)).size !== board.items.length)
      ctx.addIssue({ code: 'custom', message: 'Mã giấy bị trùng' });
  });
export type Board = z.infer<typeof boardSchema>;
export function parseBoard(value: unknown): Board {
  const board = boardSchema.parse(value);
  return {
    ...board,
    items: board.items.map((i) => ({
      ...i,
      x: clamp(i.x, 0, BOARD_MAX_W - i.w),
      y: clamp(i.y, 32, BOARD_MAX_H - i.h),
    })),
  };
}
export function makeItem(
  type: BoardItem['type'],
  attrs: Partial<BoardItem> = {},
): BoardItem {
  const todayIso = new Date().toISOString().slice(0, 10);
  const defaultsByType: Partial<BoardItem> =
    type === 'event'
      ? {
          h: 210,
          color: '#ffffff',
          attColor: '#e88ec6',
          attachment: 'none',
          event_date: todayIso,
          text: 'Hạn chuẩn bị đề ôn tập',
        }
      : type === 'goal'
        ? {
            w: 260,
            h: 175,
            color: '#eef7f3',
            attachment: 'none',
            title: 'MỤC TIÊU THÁNG',
            goal_current: 12,
            goal_target: 20,
            goal_unit: 'buổi',
          }
        : type === 'quote'
          ? {
              w: 250,
              h: 210,
              color: '#f9e3ee',
              attachment: 'tape',
              font: 'hand',
              text: 'Mỗi ngày tốt hơn một chút cũng là một thành công.',
              date: 'Một lời nhắn cho bản thân',
            }
          : type === 'habit'
            ? {
                w: 270,
                h: 175,
                color: '#ffffff',
                attachment: 'none',
                title: 'HABIT TRACKER',
                text: 'Đọc sách mỗi ngày',
                habit_days: [true, true, true, true, false, false, false],
              }
            : type === 'string'
              ? {
                  w: 520,
                  h: 76,
                  color: '#ffffff',
                  attColor: '#e88ec6',
                  attachment: 'none',
                  title: 'Dây treo',
                  string_style: 'rope',
                  string_curve: 'sag',
                }
              : type === 'reminder'
                ? {
                    w: 250,
                    h: 190,
                    color: '#fff5cc',
                    attachment: 'pin',
                    title: 'Nhắc việc',
                    text: 'Chuẩn bị bài tập cho học sinh',
                    remind_at: `${todayIso}T18:00`,
                    repeat_rule: 'none',
                  }
                : type === 'student_note'
                  ? {
                      w: 255,
                      h: 195,
                      color: '#fce8f3',
                      attachment: 'tape',
                      title: 'Ghi chú học sinh',
                      text: 'Cần ôn lại kiến thức trọng tâm buổi trước.',
                    }
                  : type === 'session_pin'
                    ? {
                        w: 250,
                        h: 195,
                        color: '#e8f4ff',
                        attachment: 'magnet',
                        title: 'Lịch học tiếp theo',
                      }
                    : type === 'debt_pin'
                      ? {
                          w: 250,
                          h: 195,
                          color: '#fff0f2',
                          attachment: 'pin',
                          title: 'Học phí cần xử lý',
                        }
                      : type === 'task_pin'
                        ? {
                            w: 255,
                            h: 190,
                            color: '#e9f6ef',
                            attachment: 'clip',
                            title: 'Công việc cần làm',
                          }
                        : {};

  return {
    id: crypto.randomUUID(),
    type,
    x: 55,
    y: 85,
    w: 238,
    h: type === 'photo' ? 266 : type === 'art' ? 190 : 220,
    rot: 0,
    color: colors[0],
    attachment: type === 'art' ? 'none' : 'tape',
    attColor: attachmentColors[0],
    paper: 'plain',
    art: type === 'art' ? 'empty' : undefined,
    font: 'normal',
    title: '',
    text: '',
    checks: [],
    image: '',
    photo_frame: type === 'photo' ? 'classic' : undefined,
    caption: '',
    date: '',
    ...defaultsByType,
    ...attrs,
  };
}
export async function loadPhoto(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Vui lòng chọn ảnh.');
  if (file.size > 25 * 1024 * 1024) throw new Error('Ảnh tối đa 25 MB.');
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const scale = Math.min(1, 1000 / Math.max(img.width, img.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Không thể xử lý ảnh.');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.84);
  } finally {
    URL.revokeObjectURL(url);
  }
}
