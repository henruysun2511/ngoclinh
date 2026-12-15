"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, RefreshCw, Save, Search } from "lucide-react";
import { toast } from "sonner";
import { DataTable, type Column } from "@/components/common/data-table";
import { PageHeader } from "@/components/common/page-header";
import { Pagination } from "@/components/common/pagination";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/common/states";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input, Select, Textarea } from "@/components/ui/input";
import { ApiError, extractErrorMessage } from "@/lib/api-error";
import { feedbackService } from "../feedback.service";
import {
  feedbackCategories,
  feedbackStatuses,
  type FeedbackCategory,
  type FeedbackDetail,
  type FeedbackStatus,
  type FeedbackSummary,
} from "../feedback.types";

const date = (value: string) =>
  new Date(value).toLocaleString("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
const tone = (status: FeedbackStatus) =>
  status === "DONE"
    ? "mint"
    : status === "DECLINED"
      ? "neutral"
      : status === "NEW"
        ? "pink"
        : "yellow";

function FeedbackEditor({
  detail,
  reload,
}: {
  detail: FeedbackDetail;
  reload: () => void;
}) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState(detail.status);
  const [note, setNote] = useState(detail.admin_note);
  const update = useMutation({
    mutationFn: () =>
      feedbackService.update(detail.id, {
        status,
        admin_note: note,
        row_version: detail.row_version,
      }),
    onSuccess: (data) => {
      queryClient.setQueryData(["feedback", "detail", detail.id], data);
      void queryClient.invalidateQueries({ queryKey: ["feedback", "list"] });
      toast.success("Đã lưu trạng thái và ghi chú.");
    },
  });
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap gap-2">
        <Badge tone="yellow">{feedbackCategories[detail.category]}</Badge>
        <Badge tone={tone(detail.status)}>
          {feedbackStatuses[detail.status]}
        </Badge>
      </div>
      <div>
        <h3 className="break-words text-xl font-extrabold">{detail.title}</h3>
        <p className="mt-2 text-xs text-muted-foreground">
          {detail.sender_name} · {detail.sender_user_id ? "Tài khoản" : "Khách"}{" "}
          · {date(detail.created_at)}
        </p>
        {detail.sender_email && (
          <p className="mt-1 break-all text-xs">
            Email liên hệ: {detail.sender_email}
          </p>
        )}
      </div>
      <div className="whitespace-pre-wrap break-words border-2 bg-muted/30 p-4 text-sm leading-7">
        {detail.content}
      </div>
      <form
        className="grid gap-4 border-t-2 pt-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (!update.isPending) update.mutate();
        }}
      >
        <label
          htmlFor="feedback-admin-status"
          className="grid gap-1.5 text-sm font-bold"
        >
          Trạng thái xử lý
          <Select
            id="feedback-admin-status"
            aria-label="Trạng thái xử lý"
            value={status}
            disabled={update.isPending}
            onChange={(event) =>
              setStatus(event.target.value as FeedbackStatus)
            }
          >
            {Object.entries(feedbackStatuses).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </label>
        <label
          htmlFor="feedback-admin-note"
          className="grid gap-1.5 text-sm font-bold"
        >
          Ghi chú nội bộ
          <Textarea
            id="feedback-admin-note"
            aria-label="Ghi chú nội bộ"
            value={note}
            maxLength={3000}
            rows={4}
            disabled={update.isPending}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Ghi lại kết quả xem xét hoặc hướng xử lý…"
          />
          <small className="font-normal text-muted-foreground">
            Chỉ admin xem được ghi chú này.
          </small>
        </label>
        {update.error && (
          <div
            className="grid gap-2 border-2 border-destructive bg-destructive/5 p-3"
            role="alert"
          >
            <p className="text-sm text-destructive">
              {extractErrorMessage(update.error)}
            </p>
            {update.error instanceof ApiError &&
              update.error.status === 409 && (
                <Button variant="secondary" onClick={reload}>
                  Tải bản mới
                </Button>
              )}
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <small className="text-xs text-muted-foreground">
            Cập nhật: {date(detail.updated_at)}
          </small>
          <Button type="submit" loading={update.isPending}>
            <Save aria-hidden />
            Lưu xử lý
          </Button>
        </div>
      </form>
    </div>
  );
}

export function AdminFeedbackView() {
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [category, setCategory] = useState<FeedbackCategory | "">("");
  const [status, setStatus] = useState<FeedbackStatus | "">("");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const filters = {
    q: q || undefined,
    category: category || undefined,
    status: status || undefined,
    page,
    page_size: 10,
  };
  const list = useQuery({
    queryKey: ["feedback", "list", filters],
    queryFn: ({ signal }) => feedbackService.list(filters, signal),
  });
  const detail = useQuery({
    queryKey: ["feedback", "detail", selectedId],
    queryFn: ({ signal }) => feedbackService.detail(selectedId!, signal),
    enabled: !!selectedId,
    staleTime: 0,
  });
  const columns: Column<FeedbackSummary>[] = [
    {
      key: "title",
      header: "Tiêu đề",
      render: (row) => (
        <button
          className="max-w-[300px] break-words text-left font-bold hover:text-pink-strong hover:underline"
          onClick={() => setSelectedId(row.id)}
        >
          {row.title}
        </button>
      ),
    },
    {
      key: "category",
      header: "Loại",
      render: (row) => (
        <Badge tone="yellow">{feedbackCategories[row.category]}</Badge>
      ),
    },
    {
      key: "sender",
      header: "Người gửi",
      render: (row) => (
        <div className="grid gap-1">
          <b className="break-words">{row.sender_name}</b>
          <small className="text-muted-foreground">
            {row.sender_user_id ? "Tài khoản" : "Khách"}
          </small>
        </div>
      ),
    },
    {
      key: "created_at",
      header: "Ngày gửi",
      render: (row) => (
        <span className="whitespace-nowrap text-xs">
          {date(row.created_at)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Trạng thái",
      render: (row) => (
        <Badge tone={tone(row.status)}>{feedbackStatuses[row.status]}</Badge>
      ),
    },
    {
      key: "actions",
      header: "Chi tiết",
      render: (row) => (
        <Button
          size="sm"
          variant="secondary"
          onClick={() => setSelectedId(row.id)}
          aria-label={`Xem góp ý: ${row.title}`}
        >
          <Eye aria-hidden />
          Xem
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="HỘP THƯ ADMIN MÈO"
        title="Góp ý & đề xuất"
        description="Lắng nghe ý tưởng, xem xét góp ý và theo dõi hướng xử lý."
        action={
          <Button
            variant="secondary"
            onClick={() => {
              void list.refetch();
            }}
            disabled={list.isFetching}
          >
            <RefreshCw aria-hidden />
            Tải lại
          </Button>
        }
      />
      <div className="grid gap-4 border-2 bg-white p-4 shadow-paper-mint lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <form
          className="flex items-end gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            setQ(search.trim());
            setPage(1);
          }}
        >
          <label
            htmlFor="feedback-search"
            className="grid min-w-0 flex-1 gap-1.5 text-xs font-bold"
          >
            Tìm kiếm
            <Input
              id="feedback-search"
              aria-label="Tìm kiếm"
              value={search}
              maxLength={120}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Tiêu đề, nội dung, người gửi…"
            />
          </label>
          <Button type="submit" className="h-10" aria-label="Tìm góp ý">
            <Search aria-hidden />
            Tìm
          </Button>
        </form>
        <label
          htmlFor="feedback-filter-category"
          className="grid gap-1.5 text-xs font-bold"
        >
          Loại góp ý
          <Select
            id="feedback-filter-category"
            aria-label="Loại góp ý"
            value={category}
            onChange={(event) => {
              setCategory(event.target.value as FeedbackCategory | "");
              setPage(1);
            }}
          >
            <option value="">Tất cả loại</option>
            {Object.entries(feedbackCategories).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </label>
        <label
          htmlFor="feedback-filter-status"
          className="grid gap-1.5 text-xs font-bold"
        >
          Trạng thái
          <Select
            id="feedback-filter-status"
            aria-label="Trạng thái"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as FeedbackStatus | "");
              setPage(1);
            }}
          >
            <option value="">Tất cả trạng thái</option>
            {Object.entries(feedbackStatuses).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </label>
      </div>
      {list.isPending ? (
        <LoadingState label="Đang mở hộp thư góp ý…" />
      ) : list.error ? (
        <ErrorState
          message={extractErrorMessage(list.error)}
          onRetry={() => {
            void list.refetch();
          }}
        />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={list.data.items}
            rowKey={(row) => row.id}
            caption="Danh sách góp ý và đề xuất gửi Admin Mèo"
            emptyState={
              <EmptyState
                framed={false}
                title="Chưa có góp ý phù hợp"
                description="Các lời nhắn mới sẽ xuất hiện tại đây. Bạn cũng có thể đổi bộ lọc để xem thêm."
              />
            }
          />
          <Pagination
            page={page}
            pageSize={10}
            total={list.data.total}
            onPageChange={setPage}
          />
        </>
      )}
      <Dialog
        open={!!selectedId}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null);
        }}
        title="Chi tiết góp ý"
        code="ADMIN MÈO XEM THƯ"
        description="Nội dung người dùng gửi và ghi chú xử lý dành riêng cho admin."
      >
        {detail.isPending ? (
          <LoadingState label="Đang tải nội dung…" />
        ) : detail.error ? (
          <ErrorState
            message={extractErrorMessage(detail.error)}
            onRetry={() => {
              void detail.refetch();
            }}
          />
        ) : detail.data ? (
          <FeedbackEditor
            key={`${detail.data.id}:${detail.data.row_version}`}
            detail={detail.data}
            reload={() => {
              void detail.refetch();
            }}
          />
        ) : null}
      </Dialog>
    </div>
  );
}
