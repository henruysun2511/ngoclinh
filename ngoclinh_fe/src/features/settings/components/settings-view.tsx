'use client';

import { useState } from 'react';
import { Eye, Pencil, RotateCcw } from 'lucide-react';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { PageHeader } from '@/components/common/page-header';
import { ErrorState, StatsSkeleton } from '@/components/common/states';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  useBillingSettingsQuery,
  useRemindersQuery,
  useResetTuitionTemplateMutation,
  useTuitionTemplateQuery,
} from '../queries/useSettingsQuery';
import {
  BillingReminderDialog,
  DueRuleDialog,
  LessonReminderDialog,
  TemplateEditDialog,
  TemplatePreviewDialog,
} from './settings-dialogs';

type ActiveModal =
  | 'reminder'
  | 'period'
  | 'due'
  | 'template'
  | 'preview'
  | 'reset'
  | null;

export function SettingsView() {
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);

  const billingQuery = useBillingSettingsQuery();
  const remindersQuery = useRemindersQuery();
  const templateQuery = useTuitionTemplateQuery();
  const resetTemplateMutation = useResetTuitionTemplateMutation();

  const isPending =
    billingQuery.isPending ||
    remindersQuery.isPending ||
    templateQuery.isPending;

  const error =
    billingQuery.error || remindersQuery.error || templateQuery.error;

  if (isPending) {
    return (
      <div className="grid gap-6">
        <PageHeader
          eyebrow="CẤU HÌNH HỆ THỐNG"
          title="Cài đặt"
          description="Thiết lập nhắc nhở, kỳ tổng kết học phí, thời hạn thanh toán và mẫu phiếu."
        />
        <StatsSkeleton count={4} />
      </div>
    );
  }

  if (error || !billingQuery.data || !remindersQuery.data || !templateQuery.data) {
    return (
      <div className="grid gap-6">
        <PageHeader
          eyebrow="CẤU HÌNH HỆ THỐNG"
          title="Cài đặt"
          description="Thiết lập nhắc nhở, kỳ tổng kết học phí, thời hạn thanh toán và mẫu phiếu."
        />
        <ErrorState
          message={error?.message || 'Không thể tải cấu hình hệ thống.'}
          onRetry={() => {
            void billingQuery.refetch();
            void remindersQuery.refetch();
            void templateQuery.refetch();
          }}
        />
      </div>
    );
  }

  const { setting: billingSetting, billing_reminder: billingReminder } =
    billingQuery.data;
  const reminders = remindersQuery.data;
  const template = templateQuery.data;

  const beforeLesson = reminders.find((r) => r.type === 'BEFORE_LESSON');
  const confirmLesson = reminders.find((r) => r.type === 'CONFIRM_LESSON');
  const debtReminder = reminders.find((r) => r.type === 'DEBT') ?? null;

  const debtRepeatDays = Math.max(
    1,
    Math.round((debtReminder?.repeat_minutes ?? 4320) / 1440),
  );

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="CẤU HÌNH HỆ THỐNG"
        title="Cài đặt"
        description="Thiết lập nhắc nhở, kỳ tổng kết học phí, thời hạn thanh toán và mẫu phiếu."
      />

      <div className="grid grid-cols-1 gap-[22px] md:grid-cols-2">
        <Card tone="pink" className="p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[19px] font-extrabold">Nhắc nhở & thông báo</h2>
          </div>
          <div className="divide-y divide-dashed divide-border/25 text-[13px]">
            <div className="flex justify-between gap-3 py-2.5">
              <span className="text-muted-foreground">Nhắc lịch</span>
              <b>{beforeLesson?.is_enabled ? 'Đang bật' : 'Đã tắt'}</b>
            </div>
            <div className="flex justify-between gap-3 py-2.5">
              <span className="text-muted-foreground">Nhắc trước</span>
              <b>{beforeLesson?.offset_minutes ?? 30} phút</b>
            </div>
            <div className="flex justify-between gap-3 py-2.5">
              <span className="text-muted-foreground">Chờ sau giờ dạy</span>
              <b>{confirmLesson?.offset_minutes ?? 15} phút</b>
            </div>
            <div className="flex justify-between gap-3 py-2.5">
              <span className="text-muted-foreground">Kênh nhận</span>
              <b>Trong ứng dụng ({beforeLesson?.channel ?? 'IN_APP'})</b>
            </div>
            <div className="flex justify-between gap-3 py-2.5">
              <span className="text-muted-foreground">Múi giờ</span>
              <b>{billingSetting.timezone}</b>
            </div>
          </div>
          <div className="mt-4">
            <Button
              size="sm"
              variant="secondary"
              disabled={!beforeLesson || !confirmLesson}
              onClick={() => setActiveModal('reminder')}
            >
              <Pencil className="size-3.5" aria-hidden="true" />
              Thay đổi
            </Button>
          </div>
        </Card>

        <Card tone="mint" className="p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[19px] font-extrabold">Kỳ tổng kết học phí</h2>
          </div>
          <div className="divide-y divide-dashed divide-border/25 text-[13px]">
            <div className="flex justify-between gap-3 py-2.5">
              <span className="text-muted-foreground">Chu kỳ</span>
              <b>Tháng lịch</b>
            </div>
            <div className="flex justify-between gap-3 py-2.5">
              <span className="text-muted-foreground">Ngày nhắc tổng kết</span>
              <b>Ngày {billingReminder?.billing_day ?? 1}</b>
            </div>
            <div className="flex justify-between gap-3 py-2.5">
              <span className="text-muted-foreground">Giờ nhắc</span>
              <b>{(billingReminder?.local_time ?? '08:00').slice(0, 5)}</b>
            </div>
            <div className="flex justify-between gap-3 py-2.5">
              <span className="text-muted-foreground">Nhắc tổng kết</span>
              <b>{billingReminder?.is_enabled ? 'Bật' : 'Tắt'}</b>
            </div>
            <div className="flex justify-between gap-3 py-2.5">
              <span className="text-muted-foreground">Hiệu lực từ</span>
              <b>{billingSetting.valid_from}</b>
            </div>
          </div>
          <div className="mt-4">
            <Button
              size="sm"
              variant="secondary"
              disabled={!billingReminder}
              onClick={() => setActiveModal('period')}
            >
              <Pencil className="size-3.5" aria-hidden="true" />
              Thay đổi
            </Button>
          </div>
        </Card>

        <Card tone="yellow" className="p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[19px] font-extrabold">Thời hạn thanh toán</h2>
          </div>
          <div className="divide-y divide-dashed divide-border/25 text-[13px]">
            <div className="flex justify-between gap-3 py-2.5">
              <span className="text-muted-foreground">Quy tắc</span>
              <b>
                {billingSetting.due_rule === 'DAYS_AFTER_CLOSE'
                  ? 'Sau khi chốt'
                  : 'Ngày cố định'}
              </b>
            </div>
            <div className="flex justify-between gap-3 py-2.5">
              <span className="text-muted-foreground">
                Số ngày / ngày trong tháng
              </span>
              <b>
                {billingSetting.due_rule === 'DAYS_AFTER_CLOSE'
                  ? `${billingSetting.due_value} ngày`
                  : `Ngày ${billingSetting.due_value}`}
              </b>
            </div>
            <div className="flex justify-between gap-3 py-2.5">
              <span className="text-muted-foreground">Nhắc công nợ</span>
              <b>{debtReminder?.is_enabled ? 'Bật' : 'Tắt'}</b>
            </div>
            <div className="flex justify-between gap-3 py-2.5">
              <span className="text-muted-foreground">Nhắc lại</span>
              <b>{debtRepeatDays} ngày</b>
            </div>
          </div>
          <div className="mt-4">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setActiveModal('due')}
            >
              <Pencil className="size-3.5" aria-hidden="true" />
              Thay đổi
            </Button>
          </div>
        </Card>

        <Card tone="pink" className="p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[19px] font-extrabold">Mẫu bảng học phí</h2>
          </div>
          <div className="divide-y divide-dashed divide-border/25 text-[13px]">
            <div className="flex justify-between gap-3 py-2.5">
              <span className="text-muted-foreground">Tiêu đề</span>
              <b className="text-right">{template.title}</b>
            </div>
            <div className="flex justify-between gap-3 py-2.5">
              <span className="text-muted-foreground">Tên hiển thị</span>
              <b className="text-right">
                {template.teacher_display_name || '—'}
              </b>
            </div>
            <div className="flex justify-between gap-3 py-2.5">
              <span className="text-muted-foreground">Hiển thị nợ cũ</span>
              <b>
                {template.display_options.show_previous_debt ? 'Có' : 'Không'}
              </b>
            </div>
            <div className="flex justify-between gap-3 py-2.5">
              <span className="text-muted-foreground">Phiên bản</span>
              <b>v{template.version_no}</b>
            </div>
          </div>
          <div className="mt-4">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setActiveModal('template')}
            >
              <Pencil className="size-3.5" aria-hidden="true" />
              Thay đổi
            </Button>
          </div>
        </Card>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <Button
          variant="pink"
          onClick={() => setActiveModal('preview')}
        >
          <Eye className="size-4" aria-hidden="true" />
          Xem thử mẫu học phí
        </Button>
        <Button
          variant="secondary"
          onClick={() => setActiveModal('reset')}
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          Khôi phục mẫu mặc định
        </Button>
      </div>

      {beforeLesson && confirmLesson && (
        <LessonReminderDialog
          key={`rem-${beforeLesson.row_version}-${confirmLesson.row_version}`}
          open={activeModal === 'reminder'}
          onOpenChange={(open) => !open && setActiveModal(null)}
          beforeLesson={beforeLesson}
          confirmLesson={confirmLesson}
        />
      )}

      {billingReminder && (
        <BillingReminderDialog
          key={`bil-rem-${billingReminder.row_version}`}
          open={activeModal === 'period'}
          onOpenChange={(open) => !open && setActiveModal(null)}
          billingReminder={billingReminder}
        />
      )}

      <DueRuleDialog
        key={`due-${billingSetting.id}-${debtReminder?.row_version ?? 0}`}
        open={activeModal === 'due'}
        onOpenChange={(open) => !open && setActiveModal(null)}
        setting={billingSetting}
        debtReminder={debtReminder}
      />

      <TemplateEditDialog
        key={`tpl-${template.version_no}`}
        open={activeModal === 'template'}
        onOpenChange={(open) => !open && setActiveModal(null)}
        template={template}
      />

      <TemplatePreviewDialog
        open={activeModal === 'preview'}
        onOpenChange={(open) => !open && setActiveModal(null)}
        template={template}
      />

      <ConfirmDialog
        open={activeModal === 'reset'}
        onOpenChange={(open) => !open && setActiveModal(null)}
        loading={resetTemplateMutation.isPending}
        title="Khôi phục mẫu mặc định?"
        description="Hệ thống sẽ tạo phiên bản mẫu mới theo cấu hình mặc định ban đầu. Các bảng học phí đã chốt trước đó vẫn giữ nguyên mẫu cũ."
        confirmLabel="Khôi phục mặc định"
        onConfirm={() => {
          void resetTemplateMutation
            .mutateAsync(template.version_no)
            .then(() => setActiveModal(null))
            .catch(() => setActiveModal(null));
        }}
      />
    </div>
  );
}
