'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Checkbox, Input, Textarea } from '@/components/ui/input';
import { SelectDropdown } from '@/components/ui/select';
import {
  useCreateBillingVersionMutation,
  useCreateTuitionTemplateMutation,
  useUpdateReminderMutation,
} from '../queries/useSettingsQuery';
import type {
  BillingDueRule,
  BillingSetting,
  ReminderSetting,
  TuitionTemplate,
} from '../types/settings.types';

export function LessonReminderDialog({
  open,
  onOpenChange,
  beforeLesson,
  confirmLesson,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  beforeLesson: ReminderSetting;
  confirmLesson: ReminderSetting;
}) {
  const [enabled, setEnabled] = useState(beforeLesson.is_enabled);
  const [beforeMinutes, setBeforeMinutes] = useState(
    String(beforeLesson.offset_minutes ?? 30),
  );
  const [afterMinutes, setAfterMinutes] = useState(
    String(confirmLesson.offset_minutes ?? 15),
  );
  const [error, setError] = useState('');
  const updateMutation = useUpdateReminderMutation();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const beforeVal = Number(beforeMinutes);
    const afterVal = Number(afterMinutes);
    if (!Number.isInteger(beforeVal) || beforeVal <= 0) {
      setError('Thời gian nhắc trước buổi học phải lớn hơn 0 phút.');
      return;
    }
    if (!Number.isInteger(afterVal) || afterVal < 0) {
      setError('Thời gian chờ sau buổi học phải >= 0 phút.');
      return;
    }
    try {
      await updateMutation.mutateAsync({
        type: 'BEFORE_LESSON',
        input: {
          is_enabled: enabled,
          offset_minutes: beforeVal,
          row_version: beforeLesson.row_version,
        },
      });
      await updateMutation.mutateAsync({
        type: 'CONFIRM_LESSON',
        input: {
          is_enabled: enabled,
          offset_minutes: afterVal,
          row_version: confirmLesson.row_version,
        },
      });
      onOpenChange(false);
    } catch {
      // toast handled by mutation
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Nhắc nhở & thông báo"
      description="Cài đặt thời gian nhắc lịch dạy và xác nhận sau buổi học."
      footer={
        <>
          <Button
            variant="secondary"
            disabled={updateMutation.isPending}
            onClick={() => onOpenChange(false)}
          >
            Đóng
          </Button>
          <Button
            type="submit"
            form="lesson-reminder-form"
            loading={updateMutation.isPending}
          >
            Lưu thay đổi
          </Button>
        </>
      }
    >
      <form
        id="lesson-reminder-form"
        onSubmit={(e) => void submit(e)}
        className="grid gap-4"
      >
        <label className="flex cursor-pointer items-center gap-2.5 text-sm font-bold">
          <Checkbox
            checked={enabled}
            onChange={(e) => setEnabled(e.target.checked)}
          />
          Bật nhắc nhở lịch dạy trên hệ thống
        </label>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <Field id="before-min" label="Nhắc trước buổi học (phút)">
            <Input
              id="before-min"
              type="number"
              min={1}
              value={beforeMinutes}
              onChange={(e) => setBeforeMinutes(e.target.value)}
            />
          </Field>
          <Field id="after-min" label="Chờ xác nhận sau buổi (phút)">
            <Input
              id="after-min"
              type="number"
              min={0}
              value={afterMinutes}
              onChange={(e) => setAfterMinutes(e.target.value)}
            />
          </Field>
        </div>

        {error && (
          <p role="alert" className="text-sm font-semibold text-destructive">
            {error}
          </p>
        )}
      </form>
    </Dialog>
  );
}

export function BillingReminderDialog({
  open,
  onOpenChange,
  billingReminder,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  billingReminder: ReminderSetting;
}) {
  const [enabled, setEnabled] = useState(billingReminder.is_enabled);
  const [billingDay, setBillingDay] = useState(
    String(billingReminder.billing_day ?? 1),
  );
  const [localTime, setLocalTime] = useState(
    (billingReminder.local_time || '08:00').slice(0, 5),
  );
  const [error, setError] = useState('');
  const updateMutation = useUpdateReminderMutation();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const day = Number(billingDay);
    if (!Number.isInteger(day) || day < 1 || day > 31) {
      setError('Ngày nhắc tổng kết phải nằm trong khoảng 1–31.');
      return;
    }
    try {
      await updateMutation.mutateAsync({
        type: 'BILLING',
        input: {
          is_enabled: enabled,
          billing_day: day,
          local_time: localTime,
          row_version: billingReminder.row_version,
        },
      });
      onOpenChange(false);
    } catch {
      // handled
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Kỳ tổng kết học phí"
      description="Chu kỳ tổng kết là tháng lịch. Cấu hình ngày và giờ nhắc tổng kết hàng tháng."
      footer={
        <>
          <Button
            variant="secondary"
            disabled={updateMutation.isPending}
            onClick={() => onOpenChange(false)}
          >
            Đóng
          </Button>
          <Button
            type="submit"
            form="billing-reminder-form"
            loading={updateMutation.isPending}
          >
            Lưu thay đổi
          </Button>
        </>
      }
    >
      <form
        id="billing-reminder-form"
        onSubmit={(e) => void submit(e)}
        className="grid gap-4"
      >
        <label className="flex cursor-pointer items-center gap-2.5 text-sm font-bold">
          <Checkbox
            checked={enabled}
            onChange={(e) => setEnabled(e.target.checked)}
          />
          Bật nhắc tổng kết học phí
        </label>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <Field id="billing-day" label="Ngày nhắc tổng kết (trong tháng)">
            <Input
              id="billing-day"
              type="number"
              min={1}
              max={31}
              value={billingDay}
              onChange={(e) => setBillingDay(e.target.value)}
            />
          </Field>
          <Field id="billing-time" label="Giờ nhắc (HH:mm)">
            <Input
              id="billing-time"
              type="time"
              value={localTime}
              onChange={(e) => setLocalTime(e.target.value)}
            />
          </Field>
        </div>

        {error && (
          <p role="alert" className="text-sm font-semibold text-destructive">
            {error}
          </p>
        )}
      </form>
    </Dialog>
  );
}

export function DueRuleDialog({
  open,
  onOpenChange,
  setting,
  debtReminder,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  setting: BillingSetting;
  debtReminder: ReminderSetting | null;
}) {
  const [dueRule, setDueRule] = useState<BillingDueRule>(setting.due_rule);
  const [dueValue, setDueValue] = useState(String(setting.due_value));
  const [validFrom, setValidFrom] = useState(setting.valid_from);
  const [debtEnabled, setDebtEnabled] = useState(
    debtReminder?.is_enabled ?? true,
  );
  const [debtRepeatDays, setDebtRepeatDays] = useState(
    String(Math.max(1, Math.round((debtReminder?.repeat_minutes ?? 4320) / 1440))),
  );
  const [error, setError] = useState('');

  const createBillingMutation = useCreateBillingVersionMutation();
  const updateReminderMutation = useUpdateReminderMutation();
  const loading =
    createBillingMutation.isPending || updateReminderMutation.isPending;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const val = Number(dueValue);
    if (dueRule === 'FIXED_DAY' && (!Number.isInteger(val) || val < 1 || val > 31)) {
      setError('Ngày cố định phải từ 1 đến 31.');
      return;
    }
    if (
      dueRule === 'DAYS_AFTER_CLOSE' &&
      (!Number.isInteger(val) || val < 0 || val > 365)
    ) {
      setError('Số ngày sau khi chốt phải từ 0 đến 365.');
      return;
    }
    const repeatDays = Number(debtRepeatDays);
    if (!Number.isInteger(repeatDays) || repeatDays < 1) {
      setError('Số ngày nhắc lại công nợ phải >= 1.');
      return;
    }

    try {
      await createBillingMutation.mutateAsync({
        period_mode: 'CALENDAR_MONTH',
        due_rule: dueRule,
        due_value: val,
        valid_from: validFrom,
        expected_setting_id: setting.id,
      });
      if (debtReminder) {
        await updateReminderMutation.mutateAsync({
          type: 'DEBT',
          input: {
            is_enabled: debtEnabled,
            repeat_minutes: repeatDays * 1440,
            row_version: debtReminder.row_version,
          },
        });
      }
      onOpenChange(false);
    } catch {
      // handled
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Thời hạn thanh toán"
      description="Áp dụng cho các bảng học phí chốt từ ngày hiệu lực trở đi; không hồi tố bảng đã chốt."
      footer={
        <>
          <Button
            variant="secondary"
            disabled={loading}
            onClick={() => onOpenChange(false)}
          >
            Đóng
          </Button>
          <Button type="submit" form="due-rule-form" loading={loading}>
            Lưu thay đổi
          </Button>
        </>
      }
    >
      <form
        id="due-rule-form"
        onSubmit={(e) => void submit(e)}
        className="grid gap-4"
      >
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <Field id="due-rule" label="Quy tắc tính hạn">
            <SelectDropdown
              id="due-rule"
              value={dueRule}
              onChange={(v) => setDueRule(v as BillingDueRule)}
              options={[
                { value: 'DAYS_AFTER_CLOSE', label: 'Số ngày sau khi chốt' },
                { value: 'FIXED_DAY', label: 'Ngày cố định trong tháng' },
              ]}
            />
          </Field>
          <Field
            id="due-value"
            label={
              dueRule === 'DAYS_AFTER_CLOSE'
                ? 'Số ngày sau khi chốt'
                : 'Ngày trong tháng (1–31)'
            }
          >
            <Input
              id="due-value"
              type="number"
              min={dueRule === 'FIXED_DAY' ? 1 : 0}
              max={dueRule === 'FIXED_DAY' ? 31 : 365}
              value={dueValue}
              onChange={(e) => setDueValue(e.target.value)}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <Field id="valid-from" label="Ngày hiệu lực">
            <Input
              id="valid-from"
              type="date"
              value={validFrom}
              onChange={(e) => setValidFrom(e.target.value)}
            />
          </Field>
          <Field id="debt-repeat" label="Nhắc lại công nợ (ngày)">
            <Input
              id="debt-repeat"
              type="number"
              min={1}
              value={debtRepeatDays}
              onChange={(e) => setDebtRepeatDays(e.target.value)}
            />
          </Field>
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 text-sm font-bold">
          <Checkbox
            checked={debtEnabled}
            onChange={(e) => setDebtEnabled(e.target.checked)}
          />
          Bật nhắc công nợ quá hạn
        </label>

        {error && (
          <p role="alert" className="text-sm font-semibold text-destructive">
            {error}
          </p>
        )}
      </form>
    </Dialog>
  );
}

export function TemplateEditDialog({
  open,
  onOpenChange,
  template,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template: TuitionTemplate;
}) {
  const [title, setTitle] = useState(template.title);
  const [teacherName, setTeacherName] = useState(
    template.teacher_display_name ?? '',
  );
  const [instructions, setInstructions] = useState(
    template.payment_instructions ?? '',
  );
  const [showDebt, setShowDebt] = useState(
    template.display_options.show_previous_debt,
  );
  const [showNotes, setShowNotes] = useState(
    template.display_options.show_lesson_notes,
  );
  const [showUnitPrice, setShowUnitPrice] = useState(
    template.display_options.show_unit_price,
  );
  const [error, setError] = useState('');

  const createTemplateMutation = useCreateTuitionTemplateMutation();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!title.trim()) {
      setError('Tiêu đề phiếu học phí không được để trống.');
      return;
    }
    try {
      await createTemplateMutation.mutateAsync({
        title: title.trim(),
        teacher_display_name: teacherName.trim() || null,
        payment_instructions: instructions.trim() || null,
        display_options: {
          show_previous_debt: showDebt,
          show_lesson_notes: showNotes,
          show_unit_price: showUnitPrice,
        },
        expected_version_no: template.version_no,
      });
      onOpenChange(false);
    } catch {
      // handled
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Mẫu bảng học phí"
      description="Tùy chỉnh tiêu đề, lời nhắn thanh toán và các mục hiển thị trên phiếu."
      footer={
        <>
          <Button
            variant="secondary"
            disabled={createTemplateMutation.isPending}
            onClick={() => onOpenChange(false)}
          >
            Đóng
          </Button>
          <Button
            type="submit"
            form="template-form"
            loading={createTemplateMutation.isPending}
          >
            Lưu thay đổi
          </Button>
        </>
      }
    >
      <form
        id="template-form"
        onSubmit={(e) => void submit(e)}
        className="grid gap-4"
      >
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <Field id="tpl-title" label="Tiêu đề phiếu">
            <Input
              id="tpl-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </Field>
          <Field id="tpl-teacher" label="Tên hiển thị giáo viên">
            <Input
              id="tpl-teacher"
              value={teacherName}
              onChange={(e) => setTeacherName(e.target.value)}
            />
          </Field>
        </div>

        <Field id="tpl-msg" label="Hướng dẫn thanh toán / Lời nhắn">
          <Textarea
            id="tpl-msg"
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
          />
        </Field>

        <div className="grid gap-2 text-sm font-semibold">
          <label className="flex cursor-pointer items-center gap-2.5">
            <Checkbox
              checked={showDebt}
              onChange={(e) => setShowDebt(e.target.checked)}
            />
            Hiển thị nợ cũ trên phiếu
          </label>
          <label className="flex cursor-pointer items-center gap-2.5">
            <Checkbox
              checked={showNotes}
              onChange={(e) => setShowNotes(e.target.checked)}
            />
            Hiển thị ghi chú buổi học
          </label>
          <label className="flex cursor-pointer items-center gap-2.5">
            <Checkbox
              checked={showUnitPrice}
              onChange={(e) => setShowUnitPrice(e.target.checked)}
            />
            Hiển thị đơn giá từng buổi
          </label>
        </div>

        {error && (
          <p role="alert" className="text-sm font-semibold text-destructive">
            {error}
          </p>
        )}
      </form>
    </Dialog>
  );
}

export function TemplatePreviewDialog({
  open,
  onOpenChange,
  template,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template: TuitionTemplate;
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      code={`XEM THỬ · PHIÊN BẢN ${template.version_no}`}
      title="Xem thử mẫu học phí"
      footer={
        <Button variant="secondary" onClick={() => onOpenChange(false)}>
          Đóng
        </Button>
      }
    >
      <div className="notebook-paper">
        <span aria-hidden="true" className="paper-tape" />
        <p className="text-center text-xs font-bold uppercase tracking-wider text-muted-foreground">
          {template.teacher_display_name || 'Sổ gia sư'}
        </p>
        <h3 className="mt-1 text-center text-xl font-extrabold">
          {template.title}
        </h3>
        <p className="mt-1 text-center text-xs text-muted-foreground">
          Học sinh: Nguyễn Minh An · Kỳ 2026-12
        </p>

        <div className="mt-4 space-y-2 border-y-2 border-dashed border-border py-3 text-xs">
          <div className="flex justify-between">
            <span>8 buổi học đủ điều kiện</span>
            {template.display_options.show_unit_price && (
              <span>200.000 đ/buổi</span>
            )}
          </div>
          {template.display_options.show_lesson_notes && (
            <p className="text-muted-foreground">
              Ghi chú: Hoàn thành bài tập Unit 1–3.
            </p>
          )}
          {template.display_options.show_previous_debt && (
            <div className="flex justify-between font-semibold">
              <span>Nợ kỳ trước</span>
              <span>0 đ</span>
            </div>
          )}
        </div>

        <p className="mt-3 text-right text-lg font-extrabold text-pink-strong">
          Tổng cộng: 1.600.000 đ
        </p>
        {template.payment_instructions && (
          <p className="mt-3 border-t border-dashed border-border pt-2 text-xs text-muted-foreground">
            {template.payment_instructions}
          </p>
        )}
      </div>
    </Dialog>
  );
}
