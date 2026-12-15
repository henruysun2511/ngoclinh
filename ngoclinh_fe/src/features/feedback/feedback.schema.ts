import { z } from "zod";

export const feedbackSchema = (guest: boolean) =>
  z
    .object({
      category: z.enum(["FEATURE", "FEEDBACK"]),
      title: z
        .string()
        .trim()
        .min(3, "Tiêu đề cần ít nhất 3 ký tự.")
        .max(120, "Tiêu đề tối đa 120 ký tự."),
      content: z
        .string()
        .trim()
        .min(10, "Nội dung cần ít nhất 10 ký tự.")
        .max(3000, "Nội dung tối đa 3000 ký tự."),
      sender_name: z.string().trim().max(100, "Tên tối đa 100 ký tự."),
      sender_email: z
        .string()
        .trim()
        .max(254, "Email tối đa 254 ký tự.")
        .refine(
          (value) => !value || z.email().safeParse(value).success,
          "Email không hợp lệ.",
        ),
      website: z.string().max(200),
    })
    .superRefine((data, context) => {
      if (guest && !data.sender_name)
        context.addIssue({
          code: "custom",
          path: ["sender_name"],
          message: "Vui lòng nhập tên của bạn.",
        });
    });

export type FeedbackFormValues = z.input<ReturnType<typeof feedbackSchema>>;
