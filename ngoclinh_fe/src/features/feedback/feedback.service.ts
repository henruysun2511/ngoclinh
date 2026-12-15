import { apiClient } from "@/lib/api-client";
import type { ApiResponse } from "@/types/api.types";
import type {
  FeedbackDetail,
  FeedbackFilters,
  FeedbackList,
  FeedbackStatus,
  SubmitFeedback,
} from "./feedback.types";

export const feedbackService = {
  async submit(input: SubmitFeedback) {
    return (
      await apiClient.post<ApiResponse<{ received: boolean }>>(
        "/feedback",
        input,
      )
    ).data.data;
  },
  async list(filters: FeedbackFilters, signal?: AbortSignal) {
    return (
      await apiClient.get<ApiResponse<FeedbackList>>("/admin/feedback", {
        params: filters,
        signal,
      })
    ).data.data;
  },
  async detail(id: string, signal?: AbortSignal) {
    return (
      await apiClient.get<ApiResponse<FeedbackDetail>>(
        `/admin/feedback/${id}`,
        { signal },
      )
    ).data.data;
  },
  async update(
    id: string,
    data: { status: FeedbackStatus; admin_note: string; row_version: number },
  ) {
    return (
      await apiClient.patch<ApiResponse<FeedbackDetail>>(
        `/admin/feedback/${id}`,
        data,
      )
    ).data.data;
  },
};
