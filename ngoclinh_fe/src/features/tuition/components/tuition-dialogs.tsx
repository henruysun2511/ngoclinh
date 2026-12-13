'use client';

import { useState } from 'react';
import { CheckCircle2, Download, Printer } from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { ErrorState, LoadingState } from '@/components/common/states';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { SelectDropdown } from '@/components/ui/select';
import { extractErrorMessage } from '@/lib/api-error';
import { useStudentDebtsQuery } from '@/features/payments/queries/usePaymentsQuery';
import {
  formatHcmDateVi,
  toHcmTimeHm,
} from '@/features/schedule/components/lesson-status-badge';
import { formatVnd } from '@/features/students/components/student-status-badge';
import {
  useCreateCorrectionMutation,
  useCreateTuitionAdjustmentMutation,
  useFinalizeTuitionMutation,
  useTuitionPreviewQuery,
} from '../queries/useTuitionQuery';
import { tuitionService } from '../services/tuition.service';
import type { TuitionAdjustmentKind } from '../types/tuition.types';

const LESSON_STATUS_LABELS: Record<string, string> = {
  PENDING: 'Chờ dạy',
  TAUGHT: 'Đã dạy',
  ABSENT: 'Nghỉ học',
  CANCELLED: 'Đã hủy',
};

export function TuitionAdjustmentDialog({
  open,
  onOpenChange,
  studentId,
  periodId,
  statementId,
  rowVersion,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  studentId: string;
  periodId: string;
  statementId?: string | null;
  rowVersion?: number;
}) {
  const createAdjMutation = useCreateTuitionAdjustmentMutation(
    studentId,
    periodId,
  );

  const [adjKind, setAdjKind] = useState<TuitionAdjustmentKind>('ADD');
  const [adjAmount, setAdjAmount] = useState('');
  const [adjReason, setAdjReason] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(adjAmount);
    if (!Number.isFinite(num) || num <= 0 || !adjReason.trim()) return;

    await createAdjMutation.mutateAsync({
      statementId,
      kind: adjKind,
      amount: num,
      reason: adjReason.trim(),
      rowVersion,
    });
    setAdjAmount('');
    setAdjReason('');
    onOpenChange(false);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Thêm khoản điều chỉnh học phí"
      code="ĐIỀU CHỈNH KỲ"
      footer={
        <>
          <Button
            type="button"
            variant="secondary"
            onClick={() => onOpenChange(false)}
          >
            Hủy
          </Button>
          <Button
            type="submit"
            form="create-adjustment-form"
            loading={createAdjMutation.isPending}
          >
            Lưu điều chỉnh
          </Button>
        </>
      }
    >
      <form
        id="create-adjustment-form"
        onSubmit={handleSubmit}
        className="space-y-4"
      >
        <Field id="adj-kind" label="Loại điều chỉnh">
          <SelectDropdown
            value={adjKind}
            onChange={(val) => setAdjKind(val as TuitionAdjustmentKind)}
            options={[
              { value: 'ADD', label: 'Cộng thêm (+)' },
              { value: 'DISCOUNT', label: 'Giảm trừ (-)' },
            ]}
          />
        </Field>

        <Field id="adj-amount" label="Số tiền (VNĐ)">
          <Input
            id="adj-amount"
            type="number"
            min={1000}
            step={1000}
            required
            value={adjAmount}
            onChange={(e) => setAdjAmount(e.target.value)}
            placeholder="Ví dụ: 100000"
          />
        </Field>

        <Field id="adj-reason" label="Lý do điều chỉnh">
          <Input
            id="adj-reason"
            required
            value={adjReason}
            onChange={(e) => setAdjReason(e.target.value)}
            placeholder="Ví dụ: Tài liệu in ấn / Thưởng chuyên cần..."
          />
        </Field>
      </form>
    </Dialog>
  );
}

export function TuitionPreviewDialog({
  open,
  onOpenChange,
  studentId,
  periodId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  studentId: string;
  periodId: string;
}) {
  const previewQuery = useTuitionPreviewQuery(studentId, periodId, open);
  const debtsQuery = useStudentDebtsQuery(open ? studentId : '');
  const finalizeMutation = useFinalizeTuitionMutation(studentId, periodId);
  const [finalizeConfirmOpen, setFinalizeConfirmOpen] = useState(false);
  const [exporting, setExporting] = useState(false);

  const data = previewQuery.data;
  const isFinalized = data?.statement?.status === 'FINALIZED';
  const showUnitPrice = data?.template.display_options?.show_unit_price !== false;
  const showLessonNotes = data?.template.display_options?.show_lesson_notes !== false;
  const showPreviousDebt = Boolean(data?.template.display_options?.show_previous_debt);

  const priorDebtAmount = (debtsQuery.data?.items ?? [])
    .filter((d) => d.period_id !== periodId)
    .reduce((sum, d) => sum + d.balance, 0);

  const handleExport = async () => {
    setExporting(true);
    try {
      await tuitionService.exportTuition(studentId, periodId, 'svg');
      toast.success('Đã xuất ảnh phiếu học phí (.svg).');
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Không thể xuất phiếu học phí.'));
    } finally {
      setExporting(false);
    }
  };

  const handleFinalize = async () => {
    if (!data?.preview_token) return;
    await finalizeMutation.mutateAsync(data.preview_token);
    setFinalizeConfirmOpen(false);
    onOpenChange(false);
  };

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={onOpenChange}
        title="Xem trước bảng học phí"
        code="FR-FEE-005 · XEM TRƯỚC & CHỐT"
        wide
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              onClick={() => onOpenChange(false)}
            >
              Đóng
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => window.print()}
            >
              <Printer className="size-4" />
              In / lưu PDF
            </Button>
            <Button
              type="button"
              variant="secondary"
              loading={exporting}
              onClick={handleExport}
            >
              <Download className="size-4" />
              Xuất ảnh
            </Button>
            {!isFinalized && (
              <Button
                type="button"
                className="bg-mint text-[#2d2540] hover:bg-mint/90"
                disabled={
                  !data || data.pending_count > 0 || data.total_due < 0
                }
                onClick={() => setFinalizeConfirmOpen(true)}
              >
                <CheckCircle2 className="size-4" />
                Chốt học phí
              </Button>
            )}
          </>
        }
      >
        {previewQuery.isError ? (
          <ErrorState framed={false} message="Không thể tải bảng học phí." onRetry={() => previewQuery.refetch()} />
        ) : previewQuery.isLoading || !data ? (
          <LoadingState label="Đang tạo bản xem trước..." />
        ) : (
          <div className="space-y-4">
            <div
              className="relative border-2 border-[#2d2540] bg-white py-[25px] pr-7 pl-10 text-[#2d2540] shadow-[5px_5px_0_var(--mint)]"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(transparent 0 31px, rgba(60,90,200,0.10) 31px 32px)',
              }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 bottom-0 left-[25px] border-l-2 border-[#e63950]/40"
              />

              <div className="text-center text-base font-bold italic text-[#2d2540]/85">
                Sổ gia sư · {data.template.teacher_display_name || 'Gia sư'}
              </div>
              <h2 className="mt-1 text-center text-[23px] font-extrabold">
                {data.template.title}
              </h2>
              <p className="mt-1.5 mb-4 text-center text-xs text-muted-foreground">
                Kỳ {data.period.label} ·{' '}
                {isFinalized ? 'ĐÃ CHỐT' : 'DỰ KIẾN – CHƯA CHỐT'}
              </p>

              <p className="text-sm">
                <b>Học sinh:</b> {data.student_name}
              </p>

              <div className="mt-3 overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b-2 border-[#2d2540]">
                      <th className="py-1.5 px-1.5 font-bold">Ngày dạy</th>
                      <th className="py-1.5 px-1.5 font-bold">Giờ</th>
                      <th className="py-1.5 px-1.5 font-bold">Trạng thái</th>
                      {showUnitPrice && (
                        <th className="py-1.5 px-1.5 text-right font-bold">
                          Thành tiền
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#2d2540]/20">
                    {data.lessons.map((l) => (
                      <tr key={l.id}>
                        <td className="py-1.5 px-1.5">
                          <div>{formatHcmDateVi(l.start_at)}</div>
                          {showLessonNotes && l.notes && (
                            <div className="text-[11px] text-muted-foreground">
                              {l.notes}
                            </div>
                          )}
                        </td>
                        <td className="py-1.5 px-1.5 whitespace-nowrap">
                          {toHcmTimeHm(l.start_at)}–{toHcmTimeHm(l.end_at)}
                        </td>
                        <td className="py-1.5 px-1.5">
                          {LESSON_STATUS_LABELS[l.status] ?? l.status}
                        </td>
                        {showUnitPrice && (
                          <td className="py-1.5 px-1.5 text-right font-bold tabular-nums">
                            {formatVnd(l.computed_charge)}
                          </td>
                        )}
                      </tr>
                    ))}
                    {data.adjustments.map((a) => (
                      <tr key={a.id}>
                        <td colSpan={showUnitPrice ? 3 : 2} className="py-1.5 px-1.5">
                          {a.kind === 'DISCOUNT' ? 'Giảm' : 'Cộng'}: {a.reason}
                        </td>
                        <td className="py-1.5 px-1.5 text-right font-bold tabular-nums">
                          {a.kind === 'DISCOUNT' ? '-' : '+'}
                          {formatVnd(a.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="my-3.5 text-right text-[22px] font-extrabold text-[#a52b69] tabular-nums">
                Tổng học phí: {formatVnd(data.total_due)}
              </div>

              {showPreviousDebt && (
                <p className="text-xs font-semibold text-[#6d450c]">
                  Nợ kỳ trước (tách riêng): {formatVnd(priorDebtAmount)}
                </p>
              )}

              {data.template.payment_instructions && (
                <p className="mt-3 text-xs italic text-muted-foreground">
                  {data.template.payment_instructions}
                </p>
              )}
            </div>

            {data.warnings.length > 0 && (
              <div className="border-2 border-dashed border-pink-strong bg-pink/15 px-3.5 py-2.5 text-xs text-[#6d450c]">
                {data.warnings.map((w) => (
                  <div key={w} className="font-semibold">
                    • {w}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Dialog>

      <ConfirmDialog
        open={finalizeConfirmOpen}
        onOpenChange={setFinalizeConfirmOpen}
        title="Chốt bảng học phí?"
        description="Sau khi chốt, bảng học phí và các buổi học trong kỳ sẽ được khóa thành bản chụp bất biến."
        confirmLabel="Xác nhận chốt"
        loading={finalizeMutation.isPending}
        onConfirm={handleFinalize}
      />
    </>
  );
}

export function TuitionCorrectionDialog({
  open,
  onOpenChange,
  statementId,
  expectedVersionNo,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  statementId: string;
  expectedVersionNo: number;
}) {
  const createCorrection = useCreateCorrectionMutation();
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [preview, setPreview] = useState<{
    before_total: number;
    after_total: number;
    paid_amount: number;
    after_balance: number;
    preview_token: string;
  } | null>(null);
  const [previewing, setPreviewing] = useState(false);

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      setPreview(null);
      setDescription('');
      setAmount('');
      setReason('');
    }
    onOpenChange(next);
  };

  const handlePreview = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!description.trim() || !reason.trim() || !Number.isFinite(num) || num === 0) {
      return;
    }
    setPreviewing(true);
    try {
      const res = await tuitionService.previewCorrection(statementId, {
        expected_version_no: expectedVersionNo,
        corrections: [{ description: description.trim(), amount: num }],
        reason: reason.trim(),
      });
      setPreview(res);
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Không thể xem trước điều chỉnh.'));
    } finally {
      setPreviewing(false);
    }
  };

  const handleConfirm = async () => {
    if (!preview) return;
    await createCorrection.mutateAsync({
      statementId,
      payload: {
        expected_version_no: expectedVersionNo,
        corrections: [{ description: description.trim(), amount: Number(amount) }],
        reason: reason.trim(),
        preview_token: preview.preview_token,
      },
    });
    handleOpenChange(false);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
      title="Điều chỉnh bảng học phí đã chốt"
      code={`FR-FEE-007 · PHIÊN BẢN v${expectedVersionNo}`}
      footer={
        preview ? (
          <>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setPreview(null)}
            >
              Sửa lại
            </Button>
            <Button
              type="button"
              loading={createCorrection.isPending}
              onClick={handleConfirm}
            >
              Xác nhận tạo v{expectedVersionNo + 1}
            </Button>
          </>
        ) : (
          <>
            <Button
              type="button"
              variant="secondary"
              onClick={() => handleOpenChange(false)}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              form="correction-preview-form"
              loading={previewing}
            >
              Xem trước tác động
            </Button>
          </>
        )
      }
    >
      {preview ? (
        <div className="space-y-3 border-2 border-border bg-white p-4 text-sm">
          <div className="flex justify-between">
            <span>Tổng phải thu hiện tại (v{expectedVersionNo})</span>
            <b>{formatVnd(preview.before_total)}</b>
          </div>
          <div className="flex justify-between">
            <span>Tổng mới (v{expectedVersionNo + 1})</span>
            <b className="text-[#a52b69]">{formatVnd(preview.after_total)}</b>
          </div>
          <div className="flex justify-between">
            <span>Đã thanh toán</span>
            <b>{formatVnd(preview.paid_amount)}</b>
          </div>
          <div className="flex justify-between border-t-2 border-dashed border-border pt-2 font-extrabold">
            <span>Dư nợ mới</span>
            <span>{formatVnd(preview.after_balance)}</span>
          </div>
        </div>
      ) : (
        <form
          id="correction-preview-form"
          onSubmit={handlePreview}
          className="space-y-4"
        >
          <Field id="corr-desc" label="Mô tả khoản điều chỉnh">
            <Input
              id="corr-desc"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ví dụ: Bổ sung buổi dạy bù ngày 29/11"
            />
          </Field>
          <Field
            id="corr-amount"
            label="Số tiền chênh lệch (VNĐ)"
            hint="Nhập số dương để cộng thêm, số âm (vd -50000) để giảm trừ"
          >
            <Input
              id="corr-amount"
              type="number"
              step={1000}
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Ví dụ: 180000 hoặc -50000"
            />
          </Field>
          <Field id="corr-reason" label="Lý do tạo phiên bản mới">
            <Input
              id="corr-reason"
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Ví dụ: Xác nhận muộn buổi học..."
            />
          </Field>
        </form>
      )}
    </Dialog>
  );
}
