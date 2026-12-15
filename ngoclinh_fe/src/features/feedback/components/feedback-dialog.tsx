"use client";

import { useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { HeartHandshake, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input, Select, Textarea } from "@/components/ui/input";
import { useAuthStore } from "@/features/auth/store/useAuthStore";
import { useProfile } from "@/features/users/queries/useProfileQuery";
import { extractErrorMessage, ApiError } from "@/lib/api-error";
import { feedbackSchema, type FeedbackFormValues } from "../feedback.schema";
import { feedbackService } from "../feedback.service";
import { feedbackCategories } from "../feedback.types";

export function FeedbackDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (value: boolean) => void;
}) {
  const authenticated = useAuthStore(
    (state) => state.status === "authenticated",
  );
  const { data: user } = useProfile();
  const [success, setSuccess] = useState(false);
  const [failure, setFailure] = useState("");
  const pending = useRef(false);
  const submission = useRef<{ fingerprint: string; request_id: string } | null>(
    null,
  );
  const {
    register,
    handleSubmit,
    reset,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FeedbackFormValues>({
    resolver: zodResolver(feedbackSchema(!authenticated)),
    defaultValues: {
      category: "FEATURE",
      title: "",
      content: "",
      sender_name: "",
      sender_email: "",
      website: "",
    },
  });
  const content = useWatch({ control, name: "content" }) || "";

  async function submit(values: FeedbackFormValues) {
    if (pending.current) return;
    pending.current = true;
    setFailure("");
    const payload = {
      category: values.category,
      title: values.title,
      content: values.content,
      website: values.website,
      ...(!authenticated
        ? {
            sender_name: values.sender_name,
            ...(values.sender_email
              ? { sender_email: values.sender_email }
              : {}),
          }
        : {}),
    };
    const fingerprint = JSON.stringify([user?.id ?? null, payload]);
    try {
      if (submission.current?.fingerprint !== fingerprint)
        submission.current = { fingerprint, request_id: crypto.randomUUID() };
      await feedbackService.submit({
        ...payload,
        request_id: submission.current!.request_id,
      });
      submission.current = null;
      setSuccess(true);
      reset();
    } catch (error) {
      setFailure(
        extractErrorMessage(
          error,
          "Chưa gửi được góp ý. Nội dung của bạn vẫn được giữ lại, hãy thử lại nhé.",
        ),
      );
      if (error instanceof ApiError && error.fieldErrors) {
        for (const field of [
          "title",
          "content",
          "sender_name",
          "sender_email",
        ] as const) {
          const message = error.fieldErrors[field]?.[0];
          if (message) setError(field, { message });
        }
      }
    } finally {
      pending.current = false;
    }
  }

  const fieldError = (field: keyof FeedbackFormValues) =>
    errors[field]?.message ? (
      <span
        id={`feedback-${field}-error`}
        className="text-xs font-medium text-destructive"
        role="alert"
      >
        {errors[field]?.message}
      </span>
    ) : null;

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!pending.current) onOpenChange(value);
      }}
      title="Góp ý cho Admin Mèo"
      code="MỘT Ý TƯỞNG NHỎ"
      description="Một tính năng bạn mong đợi, hay điều gì Mèo có thể làm tốt hơn? Hãy gửi lời nhắn cho Admin Mèo nhé."
    >
      {success ? (
        <div
          className="grid justify-items-center gap-4 py-6 text-center"
          role="status"
        >
          <HeartHandshake className="size-14 text-pink-strong" aria-hidden />
          <h3 className="text-xl font-extrabold">Cảm ơn bạn đã góp ý!</h3>
          <p className="text-sm text-muted-foreground">
            Admin Mèo đã nhận lời nhắn và sẽ xem xét ý tưởng của bạn.
          </p>
          <div className="mt-2 flex flex-wrap justify-center gap-3">
            <Button variant="secondary" onClick={() => onOpenChange(false)}>
              Đóng
            </Button>
            <Button
              onClick={() => {
                setSuccess(false);
                setFailure("");
              }}
            >
              Gửi góp ý khác
            </Button>
          </div>
        </div>
      ) : (
        <form
          noValidate
          onSubmit={(event) => {
            void handleSubmit(submit)(event);
          }}
          className="grid gap-4"
        >
          {authenticated ? (
            <p className="border-2 bg-mint/20 p-3 text-sm">
              Gửi với tài khoản <b>{user?.full_name || "của bạn"}</b>.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <label
                htmlFor="feedback-name"
                className="grid gap-1.5 text-sm font-bold"
              >
                <span id="feedback-name-label">Tên của bạn</span>
                <Input
                  id="feedback-name"
                  aria-labelledby="feedback-name-label"
                  aria-required="true"
                  autoComplete="name"
                  maxLength={100}
                  aria-invalid={!!errors.sender_name}
                  aria-describedby={
                    errors.sender_name
                      ? "feedback-sender_name-error"
                      : undefined
                  }
                  {...register("sender_name")}
                />
                {fieldError("sender_name")}
              </label>
              <label
                htmlFor="feedback-email"
                className="grid gap-1.5 text-sm font-bold"
              >
                <span id="feedback-email-label">Email liên hệ (tùy chọn)</span>
                <Input
                  id="feedback-email"
                  aria-labelledby="feedback-email-label"
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  aria-invalid={!!errors.sender_email}
                  aria-describedby={
                    errors.sender_email
                      ? "feedback-sender_email-error"
                      : undefined
                  }
                  {...register("sender_email")}
                />
                {fieldError("sender_email")}
              </label>
            </div>
          )}
          <label
            htmlFor="feedback-category"
            className="grid gap-1.5 text-sm font-bold"
          >
            <span id="feedback-category-label">Bạn muốn gửi</span>
            <Select
              id="feedback-category"
              aria-labelledby="feedback-category-label"
              {...register("category")}
            >
              {Object.entries(feedbackCategories).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </label>
          <label
            htmlFor="feedback-title"
            className="grid gap-1.5 text-sm font-bold"
          >
            <span id="feedback-title-label">Tiêu đề</span>
            <Input
              id="feedback-title"
              aria-labelledby="feedback-title-label"
              aria-required="true"
              placeholder="Ví dụ: Thêm bộ lọc lịch dạy theo học sinh"
              maxLength={120}
              aria-invalid={!!errors.title}
              aria-describedby={
                errors.title ? "feedback-title-error" : undefined
              }
              {...register("title")}
            />
            {fieldError("title")}
          </label>
          <label
            htmlFor="feedback-content"
            className="grid gap-1.5 text-sm font-bold"
          >
            <span id="feedback-content-label">Nội dung</span>
            <Textarea
              id="feedback-content"
              aria-labelledby="feedback-content-label"
              aria-required="true"
              rows={5}
              placeholder="Bạn cần điều gì, và điều đó sẽ giúp công việc của bạn như thế nào?"
              maxLength={3000}
              aria-invalid={!!errors.content}
              aria-describedby={
                errors.content ? "feedback-content-error" : undefined
              }
              {...register("content")}
            />
            {fieldError("content")}
            <small className="text-right font-normal text-muted-foreground">
              {content.length}/3000
            </small>
          </label>
          <div className="hidden" aria-hidden="true">
            <label htmlFor="feedback-website">
              Website
              <Input
                id="feedback-website"
                tabIndex={-1}
                autoComplete="off"
                {...register("website")}
              />
            </label>
          </div>
          {failure && (
            <p
              role="alert"
              className="border-2 border-destructive bg-destructive/5 p-3 text-sm text-destructive"
            >
              {failure}
            </p>
          )}
          <div className="flex flex-wrap justify-end gap-3 border-t-2 pt-4">
            <Button
              variant="secondary"
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
            >
              Để sau
            </Button>
            <Button type="submit" loading={isSubmitting}>
              <Send aria-hidden />
              Gửi cho Admin Mèo
            </Button>
          </div>
        </form>
      )}
    </Dialog>
  );
}
