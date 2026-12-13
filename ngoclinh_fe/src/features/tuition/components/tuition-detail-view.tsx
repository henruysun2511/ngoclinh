'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Download,
  FileCheck2,
  Pencil,
  Plus,
  Printer,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { extractErrorMessage } from '@/lib/api-error';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { DataTable } from '@/components/common/data-table';
import { PageHeader } from '@/components/common/page-header';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/states';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  LessonStatusBadge,
  formatHcmDateVi,
  toHcmTimeHm,
} from '@/features/schedule/components/lesson-status-badge';
import { formatVnd } from '@/features/students/components/student-status-badge';
import {
  useTuitionDetailQuery,
  useTuitionVersionsQuery,
  useVoidTuitionAdjustmentMutation,
} from '../queries/useTuitionQuery';
import { tuitionService } from '../services/tuition.service';
import {
  TuitionAdjustmentDialog,
  TuitionCorrectionDialog,
  TuitionPreviewDialog,
} from './tuition-dialogs';

export function TuitionDetailView({
  studentId,
  periodId,
}: {
  studentId: string;
  periodId: string;
}) {
  const detailQuery = useTuitionDetailQuery(studentId, periodId);
  const voidAdjMutation = useVoidTuitionAdjustmentMutation();

  const [adjDialogOpen, setAdjDialogOpen] = useState(false);

  const [voidTargetKey, setVoidTargetKey] = useState<string | null>(null);
  const [voidReason, setVoidReason] = useState('');

  const [previewOpen, setPreviewOpen] = useState(false);
  const [correctionOpen, setCorrectionOpen] = useState(false);
  const [exporting, setExporting] = useState(false);

  const versionsQuery = useTuitionVersionsQuery(
    detailQuery.data?.statement?.status === 'FINALIZED'
      ? detailQuery.data.statement.id
      : null,
  );

  if (detailQuery.isLoading) {
    return <LoadingState framed label="Đang tải chi tiết học phí..." />;
  }

  if (detailQuery.isError || !detailQuery.data) {
    return (
      <ErrorState
        message="Không thể tải chi tiết học phí."
        onRetry={() => detailQuery.refetch()}
        action={
          <Link
            href="/tuition"
            className={buttonVariants({ variant: 'secondary' })}
          >
            <ArrowLeft className="size-4" />
            Quay lại
          </Link>
        }
      />
    );
  }

  const detail = detailQuery.data;
  const isFinalized = detail.statement?.status === 'FINALIZED';

  const handleConfirmVoid = async () => {
    if (!detail.statement || !voidTargetKey) return;
    await voidAdjMutation.mutateAsync({
      statementId: detail.statement.id,
      adjustmentKey: voidTargetKey,
      reason: voidReason.trim() || 'Hủy khoản điều chỉnh',
      rowVersion: detail.statement.row_version,
    });
    setVoidTargetKey(null);
    setVoidReason('');
  };

  return (
    <div className="space-y-5">
      <div>
        <Link
          href="/tuition"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-pink-strong underline underline-offset-4"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Danh sách học phí
        </Link>
      </div>

      <PageHeader
        eyebrow={`KỲ ${detail.period.label}`}
        title={detail.student.full_name}
        description={`${detail.period.period_start} → ${detail.period.period_end}`}
        action={
          !isFinalized ? (
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setAdjDialogOpen(true)}
              >
                <Plus className="size-4" />
                Điều chỉnh học phí
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => setPreviewOpen(true)}
              >
                <FileCheck2 className="size-4" />
                Xem trước & Chốt
              </Button>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setCorrectionOpen(true)}
              >
                <Pencil className="size-4" />
                Điều chỉnh sau chốt
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                loading={exporting}
                onClick={async () => {
                  setExporting(true);
                  try {
                    await tuitionService.exportTuition(studentId, periodId, 'svg');
                    toast.success('Đã xuất ảnh phiếu học phí (.svg).');
                  } catch (error) {
                    toast.error(
                      extractErrorMessage(error, 'Không thể xuất phiếu học phí.'),
                    );
                  } finally {
                    setExporting(false);
                  }
                }}
              >
                <Download className="size-4" />
                Xuất ảnh
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => window.print()}
              >
                <Printer className="size-4" />
                In phiếu
              </Button>
            </div>
          )
        }
      />

      {detail.warnings.length > 0 && (
        <div className="border-2 border-[#a86a17] bg-[#fff3d6] p-3.5 text-xs text-[#6d450c] space-y-1">
          {detail.warnings.map((w) => (
            <div key={w} className="flex items-center gap-2 font-semibold">
              <AlertTriangle className="size-4 shrink-0" />
              <span>{w}</span>
            </div>
          ))}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <Card tone="yellow" className="p-4">
          <div className="text-[11px] font-bold uppercase text-muted-foreground">
            Tiền buổi học
          </div>
          <div className="mt-1 text-2xl font-extrabold tabular-nums">
            {formatVnd(detail.lesson_total)}
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-[11px] font-bold uppercase text-muted-foreground">
            Điều chỉnh kỳ
          </div>
          <div className="mt-1 text-2xl font-extrabold tabular-nums">
            {detail.adjustment_total > 0 ? '+' : ''}
            {formatVnd(detail.adjustment_total)}
          </div>
        </Card>
        <Card tone="mint" className="p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase text-muted-foreground">
              Tổng phải thu
            </span>
            <Badge tone={isFinalized ? 'mint' : 'yellow'}>
              {isFinalized ? 'Đã chốt' : 'Dự kiến'}
            </Badge>
          </div>
          <div className="mt-1 text-2xl font-extrabold tabular-nums">
            {formatVnd(detail.total_due)}
          </div>
          {detail.statement?.due_date && (
            <div className="mt-1 text-xs text-muted-foreground">
              Hạn thanh toán: <b>{detail.statement.due_date}</b>
            </div>
          )}
        </Card>
      </div>

      {isFinalized ? (
        <DataTable
          caption="Chi tiết phiếu học phí đã chốt (bất biến)"
          rows={detail.snapshot_items}
          rowKey={(row) => row.id}
          columns={[
            {
              key: 'line_no',
              header: '#',
              render: (row) => row.line_no,
            },
            {
              key: 'kind',
              header: 'Loại',
              render: (row) => (
                <Badge tone={row.kind === 'LESSON' ? 'mint' : 'yellow'}>
                  {row.kind === 'LESSON' ? 'Buổi học' : 'Điều chỉnh'}
                </Badge>
              ),
            },
            {
              key: 'time',
              header: 'Thời gian',
              render: (row) =>
                row.lesson_start_snapshot
                  ? `${formatHcmDateVi(row.lesson_start_snapshot)} (${toHcmTimeHm(row.lesson_start_snapshot)}–${row.lesson_end_snapshot ? toHcmTimeHm(row.lesson_end_snapshot) : ''})`
                  : '—',
            },
            {
              key: 'description',
              header: 'Nội dung',
              render: (row) => row.description,
            },
            {
              key: 'amount',
              header: 'Thành tiền',
              render: (row) => (
                <span className="font-bold tabular-nums">
                  {formatVnd(row.amount)}
                </span>
              ),
            },
          ]}
          emptyState={
            <EmptyState
              framed={false}
              title="Không có dòng chi tiết"
              description="Phiếu học phí đã chốt không có dòng dữ liệu."
            />
          }
        />
      ) : (
        <>
          <DataTable
            caption="Danh sách buổi học trong kỳ"
            rows={detail.lessons}
            rowKey={(row) => row.id}
            columns={[
              {
                key: 'date',
                header: 'Ngày học',
                render: (row) => (
                  <span className="font-bold">
                    {formatHcmDateVi(row.start_at)}
                  </span>
                ),
              },
              {
                key: 'time',
                header: 'Khung giờ',
                render: (row) =>
                  `${toHcmTimeHm(row.start_at)}–${toHcmTimeHm(row.end_at)}`,
              },
              {
                key: 'status',
                header: 'Trạng thái',
                render: (row) => <LessonStatusBadge status={row.status} />,
              },
              {
                key: 'applied_fee',
                header: 'Đơn giá',
                render: (row) => formatVnd(row.applied_fee),
              },
              {
                key: 'charge',
                header: 'Tính phí',
                render: (row) => (
                  <span className="font-bold tabular-nums">
                    {formatVnd(row.computed_charge)}
                  </span>
                ),
              },
              {
                key: 'notes',
                header: 'Ghi chú',
                render: (row) => row.notes || '—',
              },
            ]}
            emptyState={
              <EmptyState
                framed={false}
                title="Chưa có buổi học trong kỳ"
                description="Không có buổi học nào thuộc khoảng thời gian của kỳ này."
              />
            }
          />

          <DataTable
            caption="Các khoản cộng / giảm kỳ"
            rows={detail.adjustments}
            rowKey={(row) => row.id}
            columns={[
              {
                key: 'kind',
                header: 'Loại',
                render: (row) => (
                  <Badge tone={row.kind === 'ADD' ? 'yellow' : 'pink'}>
                    {row.kind === 'ADD' ? 'Cộng thêm' : 'Giảm trừ'}
                  </Badge>
                ),
              },
              {
                key: 'amount',
                header: 'Số tiền',
                render: (row) => (
                  <span className="font-bold tabular-nums">
                    {row.kind === 'ADD' ? '+' : '-'}
                    {formatVnd(row.amount)}
                  </span>
                ),
              },
              {
                key: 'reason',
                header: 'Lý do',
                render: (row) => row.reason,
              },
              {
                key: 'actions',
                header: 'Thao tác',
                render: (row) => (
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    onClick={() => {
                      setVoidTargetKey(row.adjustment_key);
                      setVoidReason('');
                    }}
                  >
                    <Trash2 className="size-3.5" />
                    Hủy
                  </Button>
                ),
              },
            ]}
            emptyState={
              <EmptyState
                framed={false}
                title="Chưa có khoản điều chỉnh"
                description="Bấm Điều chỉnh học phí để thêm khoản cộng hoặc giảm cho kỳ này."
              />
            }
          />
        </>
      )}

      <TuitionAdjustmentDialog
        open={adjDialogOpen}
        onOpenChange={setAdjDialogOpen}
        studentId={studentId}
        periodId={periodId}
        statementId={detail.statement?.id}
        rowVersion={detail.statement?.row_version}
      />

      <ConfirmDialog
        open={Boolean(voidTargetKey)}
        onOpenChange={(open) => {
          if (!open) setVoidTargetKey(null);
        }}
        title="Hủy khoản điều chỉnh?"
        description="Khoản điều chỉnh sẽ được đánh dấu hủy và không còn tính vào tổng học phí kỳ này."
        confirmLabel="Xác nhận hủy"
        loading={voidAdjMutation.isPending}
        onConfirm={handleConfirmVoid}
      />

      <TuitionPreviewDialog
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        studentId={studentId}
        periodId={periodId}
      />

      {isFinalized && detail.statement && detail.latest_version && (
        <TuitionCorrectionDialog
          open={correctionOpen}
          onOpenChange={setCorrectionOpen}
          statementId={detail.statement.id}
          expectedVersionNo={detail.latest_version.version_no}
        />
      )}

      {isFinalized && (versionsQuery.data?.length ?? 0) > 0 && (
        <Card className="p-4">
          <h3 className="mb-2 text-sm font-extrabold">
            Lịch sử các phiên bản đã chốt
          </h3>
          <div className="space-y-2 text-xs">
            {versionsQuery.data?.map((v) => (
              <div
                key={v.id}
                className="flex flex-wrap items-center justify-between gap-2 border-2 border-border bg-white px-3 py-2"
              >
                <div>
                  <span className="font-extrabold">Phiên bản v{v.version_no}</span>
                  {v.reason && (
                    <span className="ml-2 text-muted-foreground">
                      · {v.reason}
                    </span>
                  )}
                </div>
                <span className="font-extrabold tabular-nums">
                  {formatVnd(v.total_due)}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
