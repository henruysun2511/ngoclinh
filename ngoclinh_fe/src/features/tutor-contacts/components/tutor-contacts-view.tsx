'use client';

import { useState } from 'react';
import { CheckCircle2, Eye, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { DataTable, type Column } from '@/components/common/data-table';
import { PageHeader } from '@/components/common/page-header';
import { Pagination } from '@/components/common/pagination';
import { EmptyState, ErrorState } from '@/components/common/states';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Textarea } from '@/components/ui/input';
import { SelectDropdown } from '@/components/ui/select';
import {
  useDeleteTutorContactMutation,
  useTutorContactsQuery,
  useUpdateTutorContactMutation,
} from '../queries/useTutorContactsQuery';
import type {
  TutorContactItem,
  TutorContactStatus,
} from '../types/tutor-contact.types';

const STATUS_LABELS: Record<TutorContactStatus, string> = {
  NEW: 'Mới nhận',
  CONTACTED: 'Đã liên hệ',
};

const STATUS_TONES: Record<TutorContactStatus, 'pink' | 'mint'> = {
  NEW: 'pink',
  CONTACTED: 'mint',
};

const FILTER_OPTIONS: ReadonlyArray<{
  value: TutorContactStatus | '';
  label: string;
}> = [
  { value: '', label: 'Tất cả' },
  { value: 'NEW', label: 'Mới nhận' },
  { value: 'CONTACTED', label: 'Đã liên hệ' },
];

export function TutorContactsView() {
  const [statusFilter, setStatusFilter] = useState<TutorContactStatus | ''>('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [detailTarget, setDetailTarget] = useState<TutorContactItem | null>(
    null,
  );
  const [detailStatus, setDetailStatus] = useState<TutorContactStatus>('NEW');
  const [detailNote, setDetailNote] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<TutorContactItem | null>(
    null,
  );

  const { data, isPending, error, refetch } = useTutorContactsQuery({
    status: statusFilter,
    search,
    page,
  });
  const updateMutation = useUpdateTutorContactMutation();
  const deleteMutation = useDeleteTutorContactMutation();

  const hasActiveFilters = Boolean(statusFilter || search.trim());

  function resetFilters() {
    setStatusFilter('');
    setSearch('');
    setPage(1);
  }

  function openDetail(item: TutorContactItem) {
    setDetailTarget(item);
    setDetailStatus(item.status);
    setDetailNote(item.tutor_note ?? '');
  }

  async function handleQuickStatus(
    item: TutorContactItem,
    nextStatus: TutorContactStatus,
  ) {
    try {
      await updateMutation.mutateAsync({
        id: item.id,
        status: nextStatus,
        tutor_note: item.tutor_note,
      });
      toast.success('Đã cập nhật trạng thái liên hệ');
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Không thể cập nhật liên hệ.',
      );
    }
  }

  async function handleSaveDetail() {
    if (!detailTarget) return;
    try {
      await updateMutation.mutateAsync({
        id: detailTarget.id,
        status: detailStatus,
        tutor_note: detailNote,
      });
      toast.success('Đã lưu cập nhật liên hệ');
      setDetailTarget(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Không thể lưu cập nhật.',
      );
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success('Đã xóa liên hệ');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Không thể xóa liên hệ.',
      );
    }
  }

  const columns: Column<TutorContactItem>[] = [
    {
      key: 'sender',
      header: 'Người gửi',
      render: (row) => (
        <div className="grid gap-0.5">
          <span className="font-bold">{row.sender_name}</span>
          <span className="text-xs text-muted-foreground">
            {row.contact_info}
          </span>
        </div>
      ),
    },
    {
      key: 'subject',
      header: 'Môn học & Mục tiêu',
      render: (row) => (
        <div className="grid gap-0.5">
          <span className="font-medium">{row.subject || '—'}</span>
          <span className="text-xs text-muted-foreground">
            {row.target || 'Chưa chọn mục tiêu'}
          </span>
        </div>
      ),
    },
    {
      key: 'note',
      header: 'Lời nhắn',
      render: (row) => (
        <span className="line-clamp-2 max-w-[260px] text-xs text-muted-foreground">
          {row.note || 'Không có lời nhắn kèm theo'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Trạng thái',
      render: (row) => (
        <Badge tone={STATUS_TONES[row.status]}>
          {STATUS_LABELS[row.status]}
        </Badge>
      ),
    },
    {
      key: 'created_at',
      header: 'Thời gian',
      render: (row) => (
        <span className="text-xs whitespace-nowrap text-muted-foreground tabular-nums">
          {new Date(row.created_at).toLocaleString('vi-VN')}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Thao tác',
      render: (row) => (
        <div className="flex flex-wrap gap-1.5">
          <Button
            size="sm"
            variant="secondary"
            onClick={() => openDetail(row)}
          >
            <Eye className="size-3.5" aria-hidden="true" />
            Chi tiết
          </Button>
          {row.status !== 'CONTACTED' && (
            <Button
              size="sm"
              variant="secondary"
              disabled={updateMutation.isPending}
              onClick={() => void handleQuickStatus(row, 'CONTACTED')}
            >
              <CheckCircle2 className="size-3.5" aria-hidden="true" />
              Đã liên hệ
            </Button>
          )}
          <Button
            size="sm"
            variant="destructive"
            onClick={() => setDeleteTarget(row)}
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
            Xóa
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="grid gap-5">
      <PageHeader
        eyebrow="HỘP THƯ TƯ VẤN"
        title="Liên hệ tư vấn"
        description="Theo dõi các yêu cầu tư vấn học tập mà phụ huynh và học viên gửi từ trang giới thiệu."
        action={
          data ? <Badge tone="pink">{data.new_count} liên hệ mới</Badge> : null
        }
      />

      <div className="flex flex-wrap items-center gap-2.5">
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Lọc theo trạng thái liên hệ"
        >
          {FILTER_OPTIONS.map((item) => {
            const active = statusFilter === item.value;
            return (
              <button
                key={item.value || 'all'}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setStatusFilter(item.value);
                  setPage(1);
                }}
                className={
                  active
                    ? 'rounded-[30px] border-2 border-border bg-pink px-3 py-1.5 text-xs font-bold text-foreground shadow-[3px_3px_0_var(--border)]'
                    : 'rounded-[30px] border-2 border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted'
                }
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex w-full min-w-[190px] border-2 border-border bg-white shadow-[3px_3px_0_var(--primary)] focus-within:outline-[2px] focus-within:outline-ring focus-within:outline-offset-[2px] sm:ml-auto sm:w-auto">
          <input
            type="search"
            aria-label="Tìm liên hệ"
            placeholder="Tìm tên, SĐT/email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="min-w-0 flex-1 border-0 bg-white px-[11px] py-2 text-xs font-medium text-foreground outline-none! placeholder:text-muted-foreground"
          />
          <span
            aria-hidden="true"
            className="border-l-2 border-border bg-pink px-2.5 py-2 text-xs font-bold text-[#2d2540]"
          >
            Tìm
          </span>
        </div>
      </div>

      {error ? (
        <ErrorState message={error.message} onRetry={() => void refetch()} />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={data?.items ?? []}
            rowKey={(row) => row.id}
            caption="Danh sách liên hệ tư vấn"
            loading={isPending}
            emptyState={
              hasActiveFilters ? (
                <EmptyState
                  framed={false}
                  variant="search"
                  title="Không tìm thấy kết quả"
                  description="Không có liên hệ nào phù hợp với từ khóa hoặc bộ lọc đang chọn."
                  note="Thử một từ khóa khác nhé!"
                  action={
                    <Button variant="secondary" onClick={resetFilters}>
                      Xóa bộ lọc
                    </Button>
                  }
                />
              ) : (
                <EmptyState
                  framed={false}
                  variant="bell"
                  title="Chưa có liên hệ nào"
                  description="Khi phụ huynh hoặc học viên gửi form tư vấn trên trang giới thiệu, thông tin sẽ hiển thị tại đây."
                />
              )
            }
          />

          {data && data.total_pages > 1 && (
            <Pagination
              page={data.page}
              pageSize={data.limit}
              total={data.total}
              onPageChange={setPage}
            />
          )}
        </>
      )}

      <Dialog
        open={Boolean(detailTarget)}
        onOpenChange={(open) => {
          if (!open) setDetailTarget(null);
        }}
        title={detailTarget?.sender_name ?? 'Chi tiết liên hệ'}
        description={
          detailTarget
            ? `${detailTarget.contact_info} · ${new Date(detailTarget.created_at).toLocaleString('vi-VN')}`
            : undefined
        }
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setDetailTarget(null)}
            >
              Đóng
            </Button>
            <Button
              type="button"
              disabled={updateMutation.isPending}
              onClick={() => void handleSaveDetail()}
            >
              Lưu cập nhật
            </Button>
          </>
        }
      >
        {detailTarget && (
          <div className="grid gap-4">
            <div className="grid gap-1 border-2 border-dashed bg-muted/40 p-3 text-sm">
              <div>
                <strong>Môn học:</strong> {detailTarget.subject || '—'}
              </div>
              {detailTarget.target && (
                <div>
                  <strong>Mục tiêu:</strong> {detailTarget.target}
                </div>
              )}
              <div>
                <strong>Nội dung cần tư vấn:</strong>{' '}
                <span className="whitespace-pre-line">
                  {detailTarget.note || 'Không có lời nhắn kèm theo'}
                </span>
              </div>
            </div>

            <Field id="contact-detail-status" label="Trạng thái xử lý">
              <SelectDropdown
                id="contact-detail-status"
                value={detailStatus}
                onChange={(v) => setDetailStatus(v as TutorContactStatus)}
                options={[
                  { value: 'NEW', label: 'Mới nhận' },
                  { value: 'CONTACTED', label: 'Đã liên hệ' },
                ]}
              />
            </Field>

            <Field id="contact-detail-note" label="Ghi chú nội bộ của gia sư">
              <Textarea
                id="contact-detail-note"
                rows={3}
                value={detailNote}
                onChange={(e) => setDetailNote(e.target.value)}
                placeholder="Ghi chú lại lịch hẹn gọi lại, học phí đã báo..."
              />
            </Field>
          </div>
        )}
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Xóa liên hệ tư vấn?"
        description={`Bạn có chắc muốn xóa yêu cầu tư vấn từ "${deleteTarget?.sender_name ?? ''}"?`}
        confirmLabel="Xóa"
        loading={deleteMutation.isPending}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
