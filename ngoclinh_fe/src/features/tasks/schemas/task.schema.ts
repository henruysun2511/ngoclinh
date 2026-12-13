import { z } from 'zod';

export const taskFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'Vui lòng nhập tên công việc.')
      .max(150, 'Tên tối đa 150 ký tự.'),
    description: z.string().trim().max(3000, 'Mô tả tối đa 3.000 ký tự.'),
    status: z.enum(['TODO', 'IN_PROGRESS']),
    priority: z.enum(['URGENT', 'HIGH', 'MEDIUM', 'LOW']),
    category: z.enum(['TEACHING', 'TUITION', 'LEARNING', 'PERSONAL', 'OTHER']),
    start_date: z.string(),
    due_kind: z.enum(['NONE', 'DATE', 'DATETIME']),
    due_date: z.string(),
    due_time: z.string(),
    student_id: z.string(),
    lesson_id: z.string(),
    checklist: z
      .array(
        z.object({
          id: z.string().optional(),
          content: z
            .string()
            .trim()
            .min(1, 'Nhập nội dung hoặc bỏ mục trống.')
            .max(200, 'Mỗi mục tối đa 200 ký tự.'),
          is_done: z.boolean(),
        }),
      )
      .max(100, 'Checklist tối đa 100 mục.'),
  })
  .superRefine((value, context) => {
    if (value.due_kind !== 'NONE' && !value.due_date)
      context.addIssue({
        code: 'custom',
        path: ['due_date'],
        message: 'Vui lòng chọn ngày hết hạn.',
      });
    if (value.due_kind === 'DATETIME' && !value.due_time)
      context.addIssue({
        code: 'custom',
        path: ['due_time'],
        message: 'Vui lòng chọn giờ hết hạn.',
      });
    if (
      value.due_kind !== 'NONE' &&
      value.start_date &&
      value.due_date < value.start_date
    )
      context.addIssue({
        code: 'custom',
        path: ['due_date'],
        message: 'Thời hạn không được trước ngày bắt đầu.',
      });
  });
export type TaskFormValues = z.infer<typeof taskFormSchema>;
