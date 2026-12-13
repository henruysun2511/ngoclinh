'use client';

import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input, Textarea } from '@/components/ui/input';
import { SelectDropdown } from '@/components/ui/select';
import { applyFormApiError } from '@/lib/form-error';
import { formatVnd } from '@/features/students/components/student-status-badge';
import { useStudentsQuery } from '@/features/students/queries/useStudentsQuery';
import { scheduleService } from '../services/schedule.service';
import type {
  GenerateLessonsPayload,
  GenerateLessonsPreviewItem,
  GenerateLessonsPreviewResult,
  RecurringScheduleItem,
} from '../types/schedule.types';
import {
  WEEKDAY_OPTIONS,
  formatHcmDateVi,
  toHcmDateYmd,
} from './lesson-status-badge';

import {
  useCreateStudentRecurringMutation,
  useGenerateLessonsMutation,
  useUpdateRecurringVersionMutation,
} from '../queries/useScheduleQuery';
import {
  createRecurringSchema,
  generateLessonsSchema,
  type CreateRecurringFormValues,
  type GenerateLessonsFormValues,
} from '../schemas/schedule.schema';

const PREVIEW_STATUS_META: Record<
  GenerateLessonsPreviewItem['status'],
  { label: string; tone: 'mint' | 'neutral' | 'pink' | 'yellow' }
> = {
  WILL_CREATE: { label: 'Sẽ tạo', tone: 'mint' },
  SKIPPED: { label: 'Bỏ qua', tone: 'neutral' },
  CONFLICT: { label: 'Trùng lịch', tone: 'pink' },
  FAILED: { label: 'Thiếu phí', tone: 'yellow' },
};

export function RecurringScheduleDialog({
  open,
  onOpenChange,
  editingItem,
  defaultStudentId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingItem?: RecurringScheduleItem | null;
  defaultStudentId?: string;
}) {
  const { data: students } = useStudentsQuery({ page: 1, page_size: 100 });
  const createMutation = useCreateStudentRecurringMutation();
  const updateMutation = useUpdateRecurringVersionMutation();

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<CreateRecurringFormValues>({
    resolver: zodResolver(createRecurringSchema),
    defaultValues: {
      student_id: defaultStudentId ?? '',
      weekday: 1,
      start_time: '18:00',
      end_time: '19:30',
      valid_from: toHcmDateYmd(new Date()),
      valid_to: '',
      notes: '',
    },
  });

  useEffect(() => {
    if (open) {
      if (editingItem) {
        reset({
          student_id: editingItem.student_id,
          weekday: editingItem.weekday,
          start_time: editingItem.start_time.slice(0, 5),
          end_time: editingItem.end_time.slice(0, 5),
          valid_from: toHcmDateYmd(new Date()),
          valid_to: editingItem.valid_to ?? '',
          notes: editingItem.notes ?? '',
        });
      } else {
        reset({
          student_id: defaultStudentId ?? '',
          weekday: 1,
          start_time: '18:00',
          end_time: '19:30',
          valid_from: toHcmDateYmd(new Date()),
          valid_to: '',
          notes: '',
        });
      }
    }
  }, [open, editingItem, defaultStudentId, reset]);

  const studentOptions = (students?.items ?? []).map((item) => ({
    value: item.id,
    label: item.full_name,
  }));

  const onSubmit = async (values: CreateRecurringFormValues) => {
    try {
      if (editingItem) {
        await updateMutation.mutateAsync({
          id: editingItem.id,
          payload: {
            weekday: values.weekday,
            start_time: values.start_time,
            end_time: values.end_time,
            valid_from: values.valid_from,
            valid_to: values.valid_to?.trim() || undefined,
            notes: values.notes?.trim() || undefined,
            expected_schedule_id: editingItem.id,
          },
        });
      } else {
        await createMutation.mutateAsync({
          studentId: values.student_id,
          payload: {
            slots: [
              {
                weekday: values.weekday,
                start_time: values.start_time,
                end_time: values.end_time,
                notes: values.notes?.trim() || undefined,
              },
            ],
            valid_from: values.valid_from,
            valid_to: values.valid_to?.trim() || undefined,
          },
        });
      }
      onOpenChange(false);
    } catch (error) {
      applyFormApiError(
        error,
        setError,
        [
          'student_id',
          'weekday',
          'start_time',
          'end_time',
          'valid_from',
          'valid_to',
          'notes',
        ],
        'Không thể lưu lịch cố định.',
      );
    }
  };

  const pending = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={editingItem ? 'Cập nhật lịch cố định' : 'Thêm lịch cố định'}
      code="LỊCH CỐ ĐỊNH"
      footer={
        <>
          <Button
            type="button"
            variant="secondary"
            onClick={() => onOpenChange(false)}
          >
            Hủy
          </Button>
          <Button type="submit" form="recurring-schedule-form" loading={pending}>
            {editingItem ? 'Lưu phiên bản mới' : 'Tạo lịch cố định'}
          </Button>
        </>
      }
    >
      <form
        id="recurring-schedule-form"
        onSubmit={handleSubmit(onSubmit)}
        className="grid gap-4 sm:grid-cols-2"
      >
        <div className="sm:col-span-2">
          <Field
            id="recurring-student"
            label="Học sinh"
            error={errors.student_id?.message}
          >
            <Controller
              control={control}
              name="student_id"
              render={({ field }) => (
                <SelectDropdown
                  value={field.value}
                  onChange={field.onChange}
                  options={studentOptions}
                  placeholder="Chọn học sinh"
                  disabled={Boolean(editingItem || defaultStudentId)}
                />
              )}
            />
          </Field>
        </div>

        <Field
          id="recurring-weekday"
          label="Thứ trong tuần"
          error={errors.weekday?.message}
        >
          <Controller
            control={control}
            name="weekday"
            render={({ field }) => (
              <SelectDropdown
                value={String(field.value)}
                onChange={(val) => field.onChange(Number(val))}
                options={WEEKDAY_OPTIONS}
              />
            )}
          />
        </Field>

        <Field
          id="recurring-valid-from"
          label="Áp dụng từ ngày"
          error={errors.valid_from?.message}
        >
          <Input id="recurring-valid-from" type="date" {...register('valid_from')} />
        </Field>

        <Field
          id="recurring-start"
          label="Giờ bắt đầu"
          error={errors.start_time?.message}
        >
          <Input id="recurring-start" type="time" {...register('start_time')} />
        </Field>

        <Field
          id="recurring-end"
          label="Giờ kết thúc"
          error={errors.end_time?.message}
        >
          <Input id="recurring-end" type="time" {...register('end_time')} />
        </Field>

        <div className="sm:col-span-2">
          <Field
            id="recurring-valid-to"
            label="Đến ngày (tuỳ chọn)"
            error={errors.valid_to?.message}
          >
            <Input id="recurring-valid-to" type="date" {...register('valid_to')} />
          </Field>
        </div>

        <div className="sm:col-span-2">
          <Field id="recurring-notes" label="Ghi chú" error={errors.notes?.message}>
            <Textarea
              id="recurring-notes"
              rows={2}
              placeholder="Ghi chú lịch cố định..."
              {...register('notes')}
            />
          </Field>
        </div>
      </form>
    </Dialog>
  );
}

export function GenerateLessonsDialog({
  open,
  onOpenChange,
  defaultStudentId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultStudentId?: string;
}) {
  const { data: students } = useStudentsQuery({ page: 1, page_size: 100 });
  const generateMutation = useGenerateLessonsMutation();

  const [previewData, setPreviewData] =
    useState<GenerateLessonsPreviewResult | null>(null);
  const [pendingPayload, setPendingPayload] =
    useState<GenerateLessonsPayload | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);

  const today = toHcmDateYmd(new Date());
  const nextWeekDate = new Date();
  nextWeekDate.setDate(nextWeekDate.getDate() + 14);
  const nextTwoWeeks = toHcmDateYmd(nextWeekDate);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<GenerateLessonsFormValues>({
    resolver: zodResolver(generateLessonsSchema),
    defaultValues: {
      from_date: today,
      to_date: nextTwoWeeks,
      student_id: defaultStudentId ?? '',
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        from_date: today,
        to_date: nextTwoWeeks,
        student_id: defaultStudentId ?? '',
      });
    }
  }, [open, today, nextTwoWeeks, defaultStudentId, reset]);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setPreviewData(null);
      setPendingPayload(null);
    }
    onOpenChange(nextOpen);
  };

  const studentOptions = [
    { value: '', label: 'Tất cả học sinh' },
    ...(students?.items ?? []).map((item) => ({
      value: item.id,
      label: item.full_name,
    })),
  ];

  const onPreviewSubmit = async (values: GenerateLessonsFormValues) => {
    const payload: GenerateLessonsPayload = {
      from_date: values.from_date,
      to_date: values.to_date,
      student_id: values.student_id || undefined,
    };
    setPreviewLoading(true);
    try {
      const res = await scheduleService.previewGenerateLessons(payload);
      setPendingPayload(payload);
      setPreviewData(res);
    } catch (error) {
      applyFormApiError(
        error,
        setError,
        ['from_date', 'to_date', 'student_id'],
        'Không thể xem trước danh sách buổi học.',
      );
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleConfirmGenerate = async () => {
    if (!pendingPayload) return;
    await generateMutation.mutateAsync(pendingPayload);
    handleOpenChange(false);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
      title={
        previewData
          ? 'Xem trước buổi học sẽ được tạo'
          : 'Tạo buổi theo lịch mẫu'
      }
      code="SINH LỊCH TỰ ĐỘNG"
      wide={Boolean(previewData)}
      footer={
        previewData ? (
          <>
            <Button
              type="button"
              variant="secondary"
              disabled={generateMutation.isPending}
              onClick={() => setPreviewData(null)}
            >
              Quay lại
            </Button>
            <Button
              type="button"
              disabled={previewData.summary.will_create === 0}
              loading={generateMutation.isPending}
              onClick={handleConfirmGenerate}
            >
              Xác nhận tạo ({previewData.summary.will_create} buổi)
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
              form="generate-lessons-form"
              loading={previewLoading}
            >
              Xem trước danh sách
            </Button>
          </>
        )
      }
    >
      {previewData ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2 text-xs">
            <Badge tone="mint">
              Sẽ tạo: {previewData.summary.will_create}
            </Badge>
            <Badge tone="neutral">
              Bỏ qua: {previewData.summary.skipped}
            </Badge>
            <Badge tone="pink">
              Trùng lịch: {previewData.summary.conflicts}
            </Badge>
            {previewData.summary.failed > 0 && (
              <Badge tone="yellow">
                Thiếu phí: {previewData.summary.failed}
              </Badge>
            )}
          </div>

          {previewData.items.length === 0 ? (
            <p className="border-2 border-dashed border-border bg-white p-4 text-sm text-muted-foreground">
              Không có lịch cố định nào khớp trong khoảng ngày đã chọn.
            </p>
          ) : (
            <div className="max-h-[340px] overflow-y-auto border-2 border-border bg-white">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="sticky top-0 border-b-2 border-border bg-primary text-[#2d2540]">
                  <tr>
                    <th className="px-3 py-2 font-bold">Ngày học</th>
                    <th className="px-3 py-2 font-bold">Khung giờ</th>
                    <th className="px-3 py-2 font-bold">Học sinh</th>
                    <th className="px-3 py-2 font-bold">Học phí</th>
                    <th className="px-3 py-2 font-bold">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/30">
                  {previewData.items.map((item, idx) => {
                    const meta = PREVIEW_STATUS_META[item.status];
                    return (
                      <tr key={`${item.student_id}-${item.date}-${item.start_time}-${idx}`}>
                        <td className="px-3 py-2 font-semibold">
                          {formatHcmDateVi(item.date)}
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap">
                          {item.start_time}–{item.end_time}
                        </td>
                        <td className="px-3 py-2 font-bold">
                          {item.student_name}
                        </td>
                        <td className="px-3 py-2 tabular-nums">
                          {item.applied_fee !== null
                            ? formatVnd(item.applied_fee)
                            : '—'}
                        </td>
                        <td className="px-3 py-2">
                          <div className="flex flex-col gap-0.5">
                            <Badge tone={meta.tone}>{meta.label}</Badge>
                            {item.reason && (
                              <span className="text-[11px] text-muted-foreground">
                                {item.reason}
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <form
          id="generate-lessons-form"
          onSubmit={handleSubmit(onPreviewSubmit)}
          className="grid gap-4 sm:grid-cols-2"
        >
          <Field
            id="generate-from-date"
            label="Từ ngày"
            error={errors.from_date?.message}
          >
            <Input
              id="generate-from-date"
              type="date"
              {...register('from_date')}
            />
          </Field>
          <Field
            id="generate-to-date"
            label="Đến ngày"
            error={errors.to_date?.message}
          >
            <Input id="generate-to-date" type="date" {...register('to_date')} />
          </Field>
          <div className="sm:col-span-2">
            <Field
              id="generate-student"
              label="Phạm vi học sinh"
              error={errors.student_id?.message}
            >
              <Controller
                control={control}
                name="student_id"
                render={({ field }) => (
                  <SelectDropdown
                    value={field.value ?? ''}
                    onChange={field.onChange}
                    options={studentOptions}
                  />
                )}
              />
            </Field>
          </div>
        </form>
      )}
    </Dialog>
  );
}
