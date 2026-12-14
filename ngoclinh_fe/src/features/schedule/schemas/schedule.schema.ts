import { z } from 'zod';

const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

export const createManualLessonSchema = z
  .object({
    student_id: z.string().min(1, 'Vui lòng chọn học sinh.'),
    date: z.string().min(1, 'Vui lòng chọn ngày học.'),
    start_time: z.string().regex(timeRegex, 'Giờ bắt đầu không hợp lệ (HH:mm).'),
    end_time: z.string().regex(timeRegex, 'Giờ kết thúc không hợp lệ (HH:mm).'),
    applied_fee: z.string().optional(),
    subject: z.string().max(120, 'Môn học tối đa 120 ký tự.').optional(),
    lesson_content: z.string().max(4000, 'Nội dung buổi học tối đa 4000 ký tự.').optional(),
    homework: z.string().max(2000, 'BTVN tối đa 2000 ký tự.').optional(),
    notes: z.string().max(1000, 'Ghi chú tối đa 1000 ký tự.').optional(),
  })
  .refine((data) => data.end_time > data.start_time, {
    message: 'Giờ kết thúc phải sau giờ bắt đầu.',
    path: ['end_time'],
  });

export type CreateManualLessonFormValues = z.infer<typeof createManualLessonSchema>;

export const rescheduleLessonSchema = z
  .object({
    date: z.string().min(1, 'Vui lòng chọn ngày mới.'),
    start_time: z.string().regex(timeRegex, 'Giờ bắt đầu không hợp lệ (HH:mm).'),
    end_time: z.string().regex(timeRegex, 'Giờ kết thúc không hợp lệ (HH:mm).'),
    reason: z.string().max(500, 'Lý do tối đa 500 ký tự.').optional(),
  })
  .refine((data) => data.end_time > data.start_time, {
    message: 'Giờ kết thúc phải sau giờ bắt đầu.',
    path: ['end_time'],
  });

export type RescheduleLessonFormValues = z.infer<typeof rescheduleLessonSchema>;

export const createRecurringSchema = z
  .object({
    student_id: z.string().min(1, 'Vui lòng chọn học sinh.'),
    weekday: z.number().int().min(1).max(7),
    start_time: z.string().regex(timeRegex, 'Giờ bắt đầu không hợp lệ (HH:mm).'),
    end_time: z.string().regex(timeRegex, 'Giờ kết thúc không hợp lệ (HH:mm).'),
    valid_from: z.string().min(1, 'Vui lòng chọn ngày bắt đầu áp dụng.'),
    valid_to: z.string().optional(),
    notes: z.string().max(1000, 'Ghi chú tối đa 1000 ký tự.').optional(),
  })
  .refine((data) => data.end_time > data.start_time, {
    message: 'Giờ kết thúc phải sau giờ bắt đầu.',
    path: ['end_time'],
  })
  .refine((data) => !data.valid_to || data.valid_to >= data.valid_from, {
    message: 'Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu.',
    path: ['valid_to'],
  });

export type CreateRecurringFormValues = z.infer<typeof createRecurringSchema>;

export const generateLessonsSchema = z
  .object({
    from_date: z.string().min(1, 'Vui lòng chọn từ ngày.'),
    to_date: z.string().min(1, 'Vui lòng chọn đến ngày.'),
    student_id: z.string().optional(),
  })
  .refine((data) => data.to_date >= data.from_date, {
    message: 'Đến ngày phải lớn hơn hoặc bằng từ ngày.',
    path: ['to_date'],
  });

export type GenerateLessonsFormValues = z.infer<typeof generateLessonsSchema>;
