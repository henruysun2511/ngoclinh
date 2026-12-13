'use client';

import { useMemo, useState } from 'react';
import { History, Pencil, Trash2 } from 'lucide-react';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { LoadingState } from '@/components/common/states';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input, Textarea } from '@/components/ui/input';
import { SelectDropdown } from '@/components/ui/select';
import {
  formatHcmDateVi,
  toHcmDateYmd,
  toHcmTimeHm,
} from '@/features/schedule/components/lesson-status-badge';
import { formatVnd } from '@/features/students/components/student-status-badge';
import { useStudentsQuery } from '@/features/students/queries/useStudentsQuery';
import {
  useCreatePaymentMutation,
  useDebtsQuery,
  usePaymentDetailQuery,
  usePaymentHistoryQuery,
  useUpdatePaymentMutation,
  useVoidPaymentMutation,
} from '../queries/usePaymentsQuery';
import type { DebtItem, PaymentMethod } from '../types/payments.types';

const METHOD_OPTIONS = [
  { value: 'BANK_TRANSFER', label: 'Chuyển khoản' },
  { value: 'CASH', label: 'Tiền mặt' },
  { value: 'OTHER', label: 'Khác' },
];

export const METHOD_LABELS: Record<string, string> = {
  BANK_TRANSFER: 'Chuyển khoản',
  CASH: 'Tiền mặt',
  OTHER: 'Khác',
};

const HISTORY_CHANGE_LABELS: Record<string, string> = {
  CREATE: 'Ghi nhận thanh toán',
  UPDATE: 'Cập nhật giao dịch',
  VOID: 'Hủy giao dịch ghi nhầm',
};

export function CreatePaymentDialog({
  open,
  onOpenChange,
  defaultDebt,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultDebt?: DebtItem | null;
}) {
  const { data: students } = useStudentsQuery({ page: 1, page_size: 100 });
  const createMutation = useCreatePaymentMutation();

  const [studentId, setStudentId] = useState(defaultDebt?.student_id ?? '');
  const [receivedDate, setReceivedDate] = useState(() =>
    toHcmDateYmd(new Date()),
  );
  const [method, setMethod] = useState<PaymentMethod>('BANK_TRANSFER');
  const [referenceCode, setReferenceCode] = useState('');
  const [notes, setNotes] = useState('');
  const [allocInputs, setAllocInputs] = useState<Record<string, string>>(() =>
    defaultDebt
      ? { [defaultDebt.statement_id]: String(defaultDebt.balance) }
      : {},
  );

  const effectiveStudentId = defaultDebt?.student_id ?? studentId;
  const debtsQuery = useDebtsQuery(
    {
      student_id: effectiveStudentId || undefined,
      period_id: defaultDebt?.period_id,
      page: 1,
      page_size: 50,
    },
    open && Boolean(effectiveStudentId),
  );

  const openDebts = useMemo(
    () => (debtsQuery.data?.items ?? []).filter((d) => d.balance > 0),
    [debtsQuery.data],
  );

  const studentOptions = (students?.items ?? []).map((s) => ({
    value: s.id,
    label: s.full_name,
  }));
  if (
    defaultDebt &&
    !studentOptions.some((option) => option.value === defaultDebt.student_id)
  ) {
    studentOptions.unshift({
      value: defaultDebt.student_id,
      label: defaultDebt.student_name,
    });
  }

  const parsedAllocations = useMemo(() => {
    const result: { statement_id: string; amount: number }[] = [];
    for (const debt of openDebts) {
      const raw = allocInputs[debt.statement_id];
      const num = Number(raw);
      if (raw && Number.isFinite(num) && num > 0) {
        result.push({ statement_id: debt.statement_id, amount: num });
      }
    }
    return result;
  }, [openDebts, allocInputs]);

  const totalAmount = parsedAllocations.reduce((s, a) => s + a.amount, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!effectiveStudentId || totalAmount <= 0) return;

    await createMutation.mutateAsync({
      student_id: effectiveStudentId,
      amount: totalAmount,
      received_date: receivedDate,
      method,
      reference_code: referenceCode.trim() || undefined,
      notes: notes.trim() || undefined,
      allocations: parsedAllocations,
    });
    onOpenChange(false);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Ghi nhận thanh toán"
      code="THANH TOÁN"
      wide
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
            form="create-payment-form"
            disabled={!effectiveStudentId || totalAmount <= 0}
            loading={createMutation.isPending}
          >
            Xác nhận thu {totalAmount > 0 ? formatVnd(totalAmount) : ''}
          </Button>
        </>
      }
    >
      <form
        id="create-payment-form"
        onSubmit={handleSubmit}
        className="space-y-4"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="pay-student" label="Học sinh">
            <SelectDropdown
              value={effectiveStudentId}
              onChange={(val) => {
                setStudentId(val);
                setAllocInputs({});
              }}
              options={studentOptions}
              placeholder="Chọn học sinh"
              disabled={Boolean(defaultDebt)}
            />
          </Field>

          <Field id="pay-date" label="Ngày thực nhận">
            <Input
              id="pay-date"
              type="date"
              max={toHcmDateYmd(new Date())}
              required
              value={receivedDate}
              onChange={(e) => setReceivedDate(e.target.value)}
            />
          </Field>

          <Field id="pay-method" label="Phương thức">
            <SelectDropdown
              value={method}
              onChange={(val) => setMethod(val as PaymentMethod)}
              options={METHOD_OPTIONS}
            />
          </Field>

          <Field id="pay-ref" label="Mã tham chiếu (tuỳ chọn)">
            <Input
              id="pay-ref"
              value={referenceCode}
              onChange={(e) => setReferenceCode(e.target.value)}
              placeholder="Mã giao dịch ngân hàng..."
            />
          </Field>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-extrabold uppercase text-muted-foreground">
            Phân bổ vào các kỳ còn nợ
          </div>
          {!effectiveStudentId ? (
            <p className="text-xs text-muted-foreground">
              Chọn học sinh để xem các kỳ học phí đã chốt còn dư nợ.
            </p>
          ) : debtsQuery.isLoading ? (
            <LoadingState label="Đang tải các khoản nợ..." />
          ) : openDebts.length === 0 ? (
            <p className="border-2 border-dashed border-border bg-white p-3 text-xs text-muted-foreground">
              Học sinh này hiện không có kỳ học phí đã chốt nào còn dư nợ.
            </p>
          ) : (
            <div className="space-y-2">
              {openDebts.map((debt) => (
                <div
                  key={debt.statement_id}
                  className="flex flex-wrap items-center justify-between gap-3 border-2 border-border bg-white p-3 text-xs"
                >
                  <div>
                    <div className="font-extrabold">Kỳ {debt.period_label}</div>
                    <div className="text-muted-foreground">
                      Phải thu: {formatVnd(debt.total_due)} · Còn nợ:{' '}
                      <b className="text-foreground">
                        {formatVnd(debt.balance)}
                      </b>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      min={0}
                      max={debt.balance}
                      step={1000}
                      placeholder="Số tiền"
                      value={allocInputs[debt.statement_id] ?? ''}
                      onChange={(e) =>
                        setAllocInputs((prev) => ({
                          ...prev,
                          [debt.statement_id]: e.target.value,
                        }))
                      }
                      className="h-9 w-[140px] bg-white text-xs"
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        setAllocInputs((prev) => ({
                          ...prev,
                          [debt.statement_id]: String(debt.balance),
                        }))
                      }
                    >
                      Thu đủ
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <Field id="pay-notes" label="Ghi chú">
          <Textarea
            id="pay-notes"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ghi chú giao dịch..."
          />
        </Field>
      </form>
    </Dialog>
  );
}

export function PaymentDetailDialog({
  paymentId,
  onClose,
}: {
  paymentId: string | null;
  onClose: () => void;
}) {
  const detailQuery = usePaymentDetailQuery(paymentId);
  const historyQuery = usePaymentHistoryQuery(paymentId);
  const updateMutation = useUpdatePaymentMutation(paymentId ?? '');
  const voidMutation = useVoidPaymentMutation(paymentId ?? '');

  const [mode, setMode] = useState<'detail' | 'edit' | 'history'>('detail');
  const [editMethod, setEditMethod] = useState<PaymentMethod>('BANK_TRANSFER');
  const [editDate, setEditDate] = useState('');
  const [editRef, setEditRef] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [editReason, setEditReason] = useState('');

  const [voidOpen, setVoidOpen] = useState(false);
  const [voidReason, setVoidReason] = useState('');

  const payment = detailQuery.data;

  const handleClose = () => {
    setMode('detail');
    setVoidOpen(false);
    setVoidReason('');
    onClose();
  };

  const openEditMode = () => {
    if (!payment) return;
    setEditMethod(payment.method ?? 'BANK_TRANSFER');
    setEditDate(payment.received_date);
    setEditRef(payment.reference_code ?? '');
    setEditNotes(payment.notes ?? '');
    setEditReason('');
    setMode('edit');
  };

  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payment || !editReason.trim()) return;
    await updateMutation.mutateAsync({
      received_date: editDate,
      method: editMethod,
      reference_code: editRef.trim() || undefined,
      notes: editNotes.trim() || undefined,
      reason: editReason.trim(),
      row_version: payment.row_version,
    });
    setMode('detail');
  };

  const handleConfirmVoid = async () => {
    if (!payment) return;
    await voidMutation.mutateAsync({
      reason: voidReason.trim() || 'Hủy giao dịch ghi nhầm',
      row_version: payment.row_version,
    });
    setVoidOpen(false);
    handleClose();
  };

  return (
    <>
      <Dialog
        open={Boolean(paymentId)}
        onOpenChange={(open) => {
          if (!open) handleClose();
        }}
        title={
          payment?.student_name
            ? `Giao dịch • ${payment.student_name}`
            : 'Chi tiết giao dịch'
        }
        code="CHI TIẾT THANH TOÁN"
      >
        {detailQuery.isLoading || !payment ? (
          <LoadingState label="Đang tải chi tiết giao dịch..." />
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-border pb-3">
              <Badge tone={payment.status === 'ACTIVE' ? 'mint' : 'neutral'}>
                {payment.status === 'ACTIVE' ? 'Hiệu lực' : 'Đã hủy'}
              </Badge>
              <div className="flex flex-wrap gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant={mode === 'detail' ? 'primary' : 'secondary'}
                  onClick={() => setMode('detail')}
                >
                  Thông tin
                </Button>
                {payment.status === 'ACTIVE' && (
                  <Button
                    type="button"
                    size="sm"
                    variant={mode === 'edit' ? 'primary' : 'secondary'}
                    onClick={openEditMode}
                  >
                    <Pencil className="size-3.5" />
                    Sửa
                  </Button>
                )}
                <Button
                  type="button"
                  size="sm"
                  variant={mode === 'history' ? 'primary' : 'secondary'}
                  onClick={() => setMode('history')}
                >
                  <History className="size-3.5" />
                  Lịch sử
                </Button>
              </div>
            </div>

            {mode === 'detail' && (
              <div className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2 border-2 border-border bg-white p-3.5 text-sm">
                  <div>
                    <div className="text-[11px] font-bold uppercase text-muted-foreground">
                      Số tiền thực nhận
                    </div>
                    <div className="mt-0.5 text-lg font-extrabold tabular-nums">
                      {formatVnd(payment.amount)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-bold uppercase text-muted-foreground">
                      Ngày nhận
                    </div>
                    <div className="mt-0.5 font-semibold">
                      {payment.received_date}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-bold uppercase text-muted-foreground">
                      Phương thức
                    </div>
                    <div className="mt-0.5 font-semibold">
                      {payment.method
                        ? (METHOD_LABELS[payment.method] ?? payment.method)
                        : '—'}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-bold uppercase text-muted-foreground">
                      Mã tham chiếu
                    </div>
                    <div className="mt-0.5 font-mono text-xs">
                      {payment.reference_code || '—'}
                    </div>
                  </div>
                  {payment.notes && (
                    <div className="sm:col-span-2">
                      <div className="text-[11px] font-bold uppercase text-muted-foreground">
                        Ghi chú
                      </div>
                      <div className="mt-0.5">{payment.notes}</div>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-extrabold uppercase text-muted-foreground">
                    Phân bổ vào các kỳ
                  </div>
                  {payment.allocations.map((a) => (
                    <div
                      key={a.id}
                      className="flex items-center justify-between border-2 border-border bg-white px-3 py-2 text-xs"
                    >
                      <span className="font-bold">Kỳ {a.period_label}</span>
                      <span className="font-extrabold tabular-nums">
                        {formatVnd(a.amount)}
                      </span>
                    </div>
                  ))}
                </div>

                {payment.status === 'ACTIVE' && (
                  <div className="space-y-2 border-t-2 border-dashed border-border pt-3">
                    <Field
                      id="void-pay-reason"
                      label="Lý do hủy (nếu ghi nhầm)"
                    >
                      <Input
                        id="void-pay-reason"
                        value={voidReason}
                        onChange={(e) => setVoidReason(e.target.value)}
                        placeholder="Nhập lý do hủy giao dịch..."
                      />
                    </Field>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() => setVoidOpen(true)}
                    >
                      <Trash2 className="size-3.5" />
                      Hủy giao dịch ghi nhầm
                    </Button>
                  </div>
                )}
              </div>
            )}

            {mode === 'edit' && (
              <form onSubmit={handleUpdateSubmit} className="space-y-4">
                <Field id="edit-pay-date" label="Ngày thực nhận">
                  <Input
                    id="edit-pay-date"
                    type="date"
                    max={toHcmDateYmd(new Date())}
                    required
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                  />
                </Field>
                <Field id="edit-pay-method" label="Phương thức">
                  <SelectDropdown
                    value={editMethod}
                    onChange={(val) => setEditMethod(val as PaymentMethod)}
                    options={METHOD_OPTIONS}
                  />
                </Field>
                <Field id="edit-pay-ref" label="Mã tham chiếu">
                  <Input
                    id="edit-pay-ref"
                    value={editRef}
                    onChange={(e) => setEditRef(e.target.value)}
                  />
                </Field>
                <Field id="edit-pay-notes" label="Ghi chú">
                  <Textarea
                    id="edit-pay-notes"
                    rows={2}
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                  />
                </Field>
                <Field id="edit-pay-reason" label="Lý do cập nhật">
                  <Input
                    id="edit-pay-reason"
                    required
                    value={editReason}
                    onChange={(e) => setEditReason(e.target.value)}
                    placeholder="Ví dụ: Cập nhật đúng ngày chuyển khoản..."
                  />
                </Field>
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setMode('detail')}
                  >
                    Quay lại
                  </Button>
                  <Button type="submit" loading={updateMutation.isPending}>
                    Lưu thay đổi
                  </Button>
                </div>
              </form>
            )}

            {mode === 'history' && (
              <div className="space-y-2.5">
                {!historyQuery.data?.items.length ? (
                  <p className="text-sm text-muted-foreground">
                    Chưa có lịch sử thay đổi.
                  </p>
                ) : (
                  historyQuery.data.items.map((item) => (
                    <div
                      key={item.id}
                      className="border-2 border-border bg-white p-3 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2 font-bold">
                        <span>
                          {HISTORY_CHANGE_LABELS[item.change_type] ??
                            item.change_type}
                        </span>
                        <span className="font-normal text-muted-foreground">
                          {formatHcmDateVi(item.created_at)}{' '}
                          {toHcmTimeHm(item.created_at)}
                        </span>
                      </div>
                      {item.after_data?.amount !== undefined && (
                        <div className="text-muted-foreground">
                          Số tiền: {formatVnd(String(item.after_data.amount))}
                        </div>
                      )}
                      {item.reason && (
                        <div className="text-foreground">
                          Lý do: {item.reason}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </Dialog>

      <ConfirmDialog
        open={voidOpen}
        onOpenChange={setVoidOpen}
        title="Hủy giao dịch thanh toán?"
        description="Giao dịch sẽ chuyển sang trạng thái Đã hủy và công nợ của học sinh sẽ được cộng lại tương ứng."
        confirmLabel="Xác nhận hủy"
        loading={voidMutation.isPending}
        onConfirm={handleConfirmVoid}
      />
    </>
  );
}
