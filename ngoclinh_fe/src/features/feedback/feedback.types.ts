export type FeedbackCategory = "FEATURE" | "FEEDBACK";
export type FeedbackStatus =
  "NEW" | "REVIEWING" | "PLANNED" | "DONE" | "DECLINED";

export const feedbackCategories: Record<FeedbackCategory, string> = {
  FEATURE: "Đề xuất tính năng",
  FEEDBACK: "Góp ý",
};
export const feedbackStatuses: Record<FeedbackStatus, string> = {
  NEW: "Mới",
  REVIEWING: "Đang xem xét",
  PLANNED: "Dự kiến làm",
  DONE: "Hoàn thành",
  DECLINED: "Từ chối",
};
export interface FeedbackSummary {
  id: string;
  category: FeedbackCategory;
  title: string;
  sender_user_id: string | null;
  sender_name: string;
  sender_email: string | null;
  status: FeedbackStatus;
  handled_by_id: string | null;
  created_at: string;
  updated_at: string;
  row_version: number;
}
export interface FeedbackDetail extends FeedbackSummary {
  content: string;
  admin_note: string;
}
export interface FeedbackList {
  items: FeedbackSummary[];
  page: number;
  page_size: number;
  total: number;
}
export interface FeedbackFilters {
  q?: string;
  category?: FeedbackCategory;
  status?: FeedbackStatus;
  page: number;
  page_size: number;
}
export interface SubmitFeedback {
  request_id: string;
  category: FeedbackCategory;
  title: string;
  content: string;
  sender_name?: string;
  sender_email?: string;
  website?: string;
}
