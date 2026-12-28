'use client';

import { useState } from 'react';
import {
  Archive,
  CheckCircle2,
  Clock,
  Search,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { PageHeader } from '@/components/common/page-header';
import { Pagination } from '@/components/common/pagination';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '@/components/common/states';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input, Textarea } from '@/components/ui/input';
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
  ARCHIVED: 'Lưu trữ',
};

const STATUS_TONES: Record<TutorContactStatus, 'pink' | 'mint' | 'neutral'> = {
  NEW: 'pink',
  CONTACTED: 'mint',
  ARCHIVED: 'neutral',
};

export function TutorContactsView() {
  const [statusFilter, setStatusFilter] = useState<TutorContactStatus | ''>('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<TutorContactItem | null>(
    null,
  );

  const { data, isLoading, isError, error, refetch } = useTutorContactsQuery({
    status: statusFilter,
    search,
    page,
  });
  const updateMutation = useUpdateTutorContactMutation();
  const deleteMutation = useDeleteTutorContactMutation();

  async function handleUpdate(
    item: TutorContactItem,
    nextStatus: TutorContactStatus,
  ) {
    try {
      await updateMutation.mutateAsync({
        id: item.id,
        status: nextStatus,
        tutor_note: noteDrafts[item.id] ?? item.tutor_note,
      });
      toast.success('Đã cập nhật trạng thái liên hệ');
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Không thể cập nhật liên hệ.',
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

  return (
    <>
      <PageHeader
        eyebrow="HỘP THƯ TƯ VẤN"
        title="Liên hệ từ trang giới thiệu"
        description="Theo dõi các yêu cầu tư vấn học tập mà phụ huynh và học viên gửi từ trang giới thiệu của bạn."
      />

      {/* Filter Bar */}
      <Card tone="yellow" className="mb-5 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Tìm theo tên, SĐT/email, môn học..."
                className="pl-9"
              />
            </div>
            <div className="w-48">
              <SelectDropdown
                value={statusFilter}
                onChange={(val) => {
                  setStatusFilter(val as TutorContactStatus | '');
                  setPage(1);
                }}
                options={[
                  { value: '', label: 'Tất cả trạng thái' },
                  { value: 'NEW', label: 'Mới nhận' },
                  { value: 'CONTACTED', label: 'Đã liên hệ' },
                  { value: 'ARCHIVED', label: 'Lưu trữ' },
                ]}
              />
            </div>
          </div>

          {data && (
            <div className="flex items-center gap-2 text-xs font-bold">
              <Badge tone="pink">{data.new_count} liên hệ mới</Badge>
              <span className="text-muted-foreground">
                Tổng: {data.total}
              </span>
            </div>
          )}
        </div>
      </Card>

      {isLoading ? (
        <LoadingState
          framed
          label="Đang tải danh sách liên hệ..."
          description="Hệ thống đang lấy các yêu cầu tư vấn mới nhất."
        />
      ) : isError ? (
        <ErrorState
          message={
            error instanceof Error
              ? error.message
              : 'Không thể tải danh sách liên hệ.'
          }
          onRetry={() => void refetch()}
        />
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          variant="bell"
          title="Chưa có liên hệ nào"
          description="Khi phụ huynh hoặc học viên điền form tư vấn trên trang giới thiệu, thông tin sẽ hiển thị tại đây."
        />
      ) : (
        <div className="grid gap-4">
          {data.items.map((item) => {
            const draftNote = noteDrafts[item.id] ?? item.tutor_note;
            return (
              <Card key={item.id} tone="pink" className="grid gap-3 p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-extrabold">
                        {item.sender_name}
                      </h2>
                      <Badge tone={STATUS_TONES[item.status]}>
                        {STATUS_LABELS[item.status]}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm font-bold text-foreground">
                      Liên hệ: {item.contact_info}
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-2 text-xs font-semibold text-muted-foreground">
                      {item.subject && <span>Môn: {item.subject}</span>}
                      {item.target && <span>· Mục tiêu: {item.target}</span>}
                      <span className="inline-flex items-center gap-1">
                        · <Clock className="h-3.5 w-3.5" />
                        {new Date(item.created_at).toLocaleString('vi-VN')}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {item.status !== 'CONTACTED' && (
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        disabled={updateMutation.isPending}
                        onClick={() => void handleUpdate(item, 'CONTACTED')}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Đã liên hệ
                      </Button>
                    )}
                    {item.status !== 'ARCHIVED' && (
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        disabled={updateMutation.isPending}
                        onClick={() => void handleUpdate(item, 'ARCHIVED')}
                      >
                        <Archive className="h-3.5 w-3.5" />
                        Lưu trữ
                      </Button>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      onClick={() => setDeleteTarget(item)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Xóa
                    </Button>
                  </div>
                </div>

                {item.note && (
                  <div className="border-2 border-dashed bg-white p-3 text-sm leading-relaxed">
                    <span className="mb-1 block text-xs font-extrabold uppercase text-muted-foreground">
                      Nội dung cần tư vấn
                    </span>
                    <p className="whitespace-pre-line">{item.note}</p>
                  </div>
                )}

                <div className="grid gap-2 border-t pt-3 sm:grid-cols-[1fr_auto] sm:items-end">
                  <div className="grid gap-1">
                    <label
                      htmlFor={`contact-note-${item.id}`}
                      className="text-xs font-extrabold uppercase text-muted-foreground"
                    >
                      Ghi chú nội bộ của gia sư
                    </label>
                    <Textarea
                      id={`contact-note-${item.id}`}
                      rows={2}
                      value={draftNote}
                      onChange={(e) =>
                        setNoteDrafts((prev) => ({
                          ...prev,
                          [item.id]: e.target.value,
                        }))
                      }
                      placeholder="Ghi chú lại lịch hẹn gọi lại, học phí đã báo..."
                    />
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    disabled={updateMutation.isPending}
                    onClick={() => void handleUpdate(item, item.status)}
                  >
                    Lưu ghi chú
                  </Button>
                </div>
              </Card>
            );
          })}

          {data.total_pages > 1 && (
            <Pagination
              page={data.page}
              pageSize={data.limit}
              total={data.total}
              onPageChange={setPage}
            />
          )}
        </div>
      )}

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
    </>
  );
}
