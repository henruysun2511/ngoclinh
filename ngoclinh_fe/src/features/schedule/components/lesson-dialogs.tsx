'use client';

import { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm, useWatch } from 'react-hook-form';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Coins,
  History,
  RefreshCw,
  Trash2,
  XCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input, Textarea } from '@/components/ui/input';
import { SelectDropdown } from '@/components/ui/select';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { ErrorState, LoadingState } from '@/components/common/states';
import { applyFormApiError } from '@/lib/form-error';
import { useStudentsQuery } from '@/features/students/queries/useStudentsQuery';
import { formatVnd } from '@/features/students/components/student-status-badge';
import {
  useCancelLessonMutation,
  useCreateManualLessonMutation,
  useLessonDetailQuery,
  useLessonHistoryQuery,
  useRescheduleLessonMutation,
} from '../queries/useScheduleQuery';
import {
  useAdjustLessonStatusMutation,
  useConfirmLessonMutation,
  useUpdateLessonFeeMutation,
  useUpdateLessonNotesMutation,
} from '@/features/sessions/queries/useSessionsQuery';
import { sessionsService } from '@/features/sessions/services/sessions.service';
import type {
  PreviewLessonFeeResult,
  PreviewStatusAdjustmentResult,
} from '@/features/sessions/types/sessions.types';
import {
  createManualLessonSchema,
  rescheduleLessonSchema,
  type CreateManualLessonFormValues,
  type RescheduleLessonFormValues,
} from '../schemas/schedule.schema';
import { scheduleService } from '../services/schedule.service';
import type { LessonHistoryItem, LessonItem } from '../types/schedule.types';
import {
  LessonSourceBadge,
  LessonStatusBadge,
  formatHcmDateVi,
  toHcmDateYmd,
  toHcmIso,
  toHcmTimeHm,
} from './lesson-status-badge';

const CHANGE_TYPE_LABELS: Record<string, string> = {
  RESCHEDULE: 'Dời lịch học',
  CANCEL: 'Hủy buổi học',
  STATUS: 'Đổi trạng thái',
  FEE: 'Điều chỉnh học phí',
  NOTE: 'Cập nhật ghi chú',
  UPDATE: 'Cập nhật buổi học',
};

const HISTORY_STATUS_LABELS: Record<string, string> = {
  PENDING: 'Chờ dạy',
  TAUGHT: 'Đã dạy',
  ABSENT: 'Nghỉ học',
  CANCELLED: 'Đã hủy',
};

function formatHistoryDetail(item: LessonHistoryItem): string | null {
  const before = item.before_data ?? {};
  const after = item.after_data ?? {};

  if (item.change_type === 'RESCHEDULE') {
    const oldStart = typeof before.start_at === 'string' ? before.start_at : null;
    const oldEnd = typeof before.end_at === 'string' ? before.end_at : null;
    const newStart = typeof after.start_at === 'string' ? after.start_at : null;
    const newEnd = typeof after.end_at === 'string' ? after.end_at : null;
    if (oldStart && newStart) {
      const oldText = `${formatHcmDateVi(oldStart)} (${toHcmTimeHm(oldStart)}${oldEnd ? `–${toHcmTimeHm(oldEnd)}` : ''})`;
      const newText = `${formatHcmDateVi(newStart)} (${toHcmTimeHm(newStart)}${newEnd ? `–${toHcmTimeHm(newEnd)}` : ''})`;
      return `${oldText} → ${newText}`;
    }
  }

  if (item.change_type === 'NOTE') {
    const oldNote = typeof before.notes === 'string' && before.notes ? before.notes : 'Trống';
    const newNote = typeof after.notes === 'string' && after.notes ? after.notes : 'Trống';
    return `Ghi chú: "${oldNote}" → "${newNote}"`;
  }

  if (item.change_type === 'STATUS' || item.change_type === 'CANCEL') {
    const oldStatus = typeof before.status === 'string' ? (HISTORY_STATUS_LABELS[before.status] ?? before.status) : null;
    const newStatus = typeof after.status === 'string' ? (HISTORY_STATUS_LABELS[after.status] ?? after.status) : null;
    if (oldStatus && newStatus) {
      return `Trạng thái: ${oldStatus} → ${newStatus}`;
    }
  }

  if (item.change_type === 'FEE') {
    const oldFee = before.applied_fee !== undefined ? formatVnd(Number(before.applied_fee)) : null;
    const newFee = after.applied_fee !== undefined ? formatVnd(Number(after.applied_fee)) : null;
    if (oldFee && newFee) {
      return `Học phí: ${oldFee} → ${newFee}`;
    }
  }

  return null;
}

export function CreateManualLessonDialog({
  open,
  onOpenChange,
  defaultDate,
  defaultStudentId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultDate?: string;
  defaultStudentId?: string;
}) {
  const { data: students } = useStudentsQuery({ page: 1, page_size: 100 });
  const createMutation = useCreateManualLessonMutation();
  const [conflicts, setConflicts] = useState<LessonItem[]>([]);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<CreateManualLessonFormValues>({
    resolver: zodResolver(createManualLessonSchema),
    defaultValues: {
      student_id: defaultStudentId ?? '',
      date: defaultDate ?? toHcmDateYmd(new Date()),
      start_time: '18:00',
      end_time: '19:30',
      applied_fee: '',
      subject: '',
      lesson_content: '',
      homework: '',
      notes: '',
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        student_id: defaultStudentId ?? '',
        date: defaultDate ?? toHcmDateYmd(new Date()),
        start_time: '18:00',
        end_time: '19:30',
        applied_fee: '',
        subject: '',
        lesson_content: '',
        homework: '',
        notes: '',
      });
    }
  }, [open, defaultDate, defaultStudentId, reset]);

  const [studentId, date, startTime, endTime] = useWatch({
    control,
    name: ['student_id', 'date', 'start_time', 'end_time'],
  });

  useEffect(() => {
    if (!open || !studentId || !date || !startTime || !endTime || endTime <= startTime) {
      return;
    }

    let cancelled = false;
    const timer = setTimeout(() => {
      scheduleService
        .checkConflict({
          student_id: studentId,
          start_at: toHcmIso(date, startTime),
          end_at: toHcmIso(date, endTime),
        })
        .then((res) => {
          if (!cancelled) setConflicts(res.conflicts);
        })
        .catch(() => {
          if (!cancelled) setConflicts([]);
        });
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [open, studentId, date, startTime, endTime]);

  const visibleConflicts =
    open && studentId && date && startTime && endTime && endTime > startTime
      ? conflicts
      : [];

  const studentOptions = (students?.items ?? []).map((item) => ({
    value: item.id,
    label: item.current_fee_amount
      ? `${item.full_name} (${formatVnd(item.current_fee_amount)}/buổi)`
      : item.full_name,
  }));

  const onSubmit = async (values: CreateManualLessonFormValues) => {
    const trimmedFee = values.applied_fee?.trim();
    const parsedFee = trimmedFee ? Number(trimmedFee) : undefined;
    if (trimmedFee && (!Number.isFinite(parsedFee) || (parsedFee ?? -1) < 0)) {
      setError('applied_fee', { message: 'Học phí phải là số không âm.' });
      return;
    }

    try {
      await createMutation.mutateAsync({
        student_id: values.student_id,
        start_at: toHcmIso(values.date, values.start_time),
        end_at: toHcmIso(values.date, values.end_time),
        applied_fee: parsedFee,
        subject: values.subject?.trim() || undefined,
        lesson_content: values.lesson_content?.trim() || undefined,
        homework: values.homework?.trim() || undefined,
        notes: values.notes?.trim() || undefined,
      });
      onOpenChange(false);
    } catch (error) {
      applyFormApiError(
        error,
        setError,
        ['student_id', 'applied_fee', 'subject', 'lesson_content', 'homework', 'notes'],
        'Không thể tạo buổi học.',
      );
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Thêm buổi phát sinh"
      code="LỊCH DẠY"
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
            form="create-manual-lesson-form"
            loading={createMutation.isPending}
          >
            Tạo buổi học
          </Button>
        </>
      }
    >
      <form
        id="create-manual-lesson-form"
        onSubmit={handleSubmit(onSubmit)}
        className="grid gap-4 sm:grid-cols-2"
      >
        <div className="sm:col-span-2">
          <Field
            id="manual-lesson-student"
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
                  disabled={Boolean(defaultStudentId)}
                />
              )}
            />
          </Field>
        </div>

        <Field id="manual-lesson-date" label="Ngày học" error={errors.date?.message}>
          <Input id="manual-lesson-date" type="date" {...register('date')} />
        </Field>

        <Field
          id="manual-lesson-fee"
          label="Học phí buổi (tuỳ chọn)"
          error={errors.applied_fee?.message}
          hint="Để trống sẽ tự lấy mức phí hiệu lực tại ngày học"
        >
          <Input
            id="manual-lesson-fee"
            type="number"
            min={0}
            step={1000}
            placeholder="Mặc định theo học sinh"
            {...register('applied_fee')}
          />
        </Field>

        <Field
          id="manual-lesson-start"
          label="Giờ bắt đầu"
          error={errors.start_time?.message}
        >
          <Input id="manual-lesson-start" type="time" {...register('start_time')} />
        </Field>

        <Field
          id="manual-lesson-end"
          label="Giờ kết thúc"
          error={errors.end_time?.message}
        >
          <Input id="manual-lesson-end" type="time" {...register('end_time')} />
        </Field>

        {visibleConflicts.length > 0 && (
          <div className="sm:col-span-2 flex items-start gap-2 border-2 border-[#a86a17] bg-[#fff3d6] p-3 text-xs text-[#6d450c]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-bold">
                Phát hiện trùng lịch ({visibleConflicts.length} buổi):
              </p>
              <ul className="mt-1 list-disc pl-4 space-y-0.5">
                {visibleConflicts.map((c) => (
                  <li key={c.id}>
                    {c.student_name ?? 'Học sinh'}: {toHcmTimeHm(c.start_at)} –{' '}
                    {toHcmTimeHm(c.end_at)}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <div className="sm:col-span-2">
          <Field
            id="manual-lesson-subject"
            label="Môn học"
            error={errors.subject?.message}
          >
            <Input
              id="manual-lesson-subject"
              placeholder="Ví dụ: Đại số, Hình học, Ôn tập..."
              {...register('subject')}
            />
          </Field>
        </div>

        <div className="sm:col-span-2">
          <Field
            id="manual-lesson-content"
            label="Nội dung buổi học"
            error={errors.lesson_content?.message}
          >
            <Textarea
              id="manual-lesson-content"
              rows={2}
              placeholder="Nội dung kiến thức giảng dạy trong buổi..."
              {...register('lesson_content')}
            />
          </Field>
        </div>

        <div className="sm:col-span-2">
          <Field
            id="manual-lesson-homework"
            label="BTVN"
            error={errors.homework?.message}
          >
            <Textarea
              id="manual-lesson-homework"
              rows={2}
              placeholder="Bài tập về nhà giao cho học sinh..."
              {...register('homework')}
            />
          </Field>
        </div>

        <div className="sm:col-span-2">
          <Field
            id="manual-lesson-notes"
            label="Ghi chú"
            error={errors.notes?.message}
          >
            <Textarea
              id="manual-lesson-notes"
              rows={2}
              placeholder="Nhận xét thái độ, điểm số hoặc dặn dò..."
              {...register('notes')}
            />
          </Field>
        </div>
      </form>
    </Dialog>
  );
}

export function LessonDetailDialog({
  lessonId,
  onClose,
}: {
  lessonId: string | null;
  onClose: () => void;
}) {
  const { data: lesson, isLoading, isError, refetch } = useLessonDetailQuery(lessonId);
  const { data: historyData } = useLessonHistoryQuery(lessonId);
  const updateNotesMutation = useUpdateLessonNotesMutation(lessonId ?? '');
  const confirmMutation = useConfirmLessonMutation();
  const adjustStatusMutation = useAdjustLessonStatusMutation(lessonId ?? '');
  const updateFeeMutation = useUpdateLessonFeeMutation(lessonId ?? '');
  const rescheduleMutation = useRescheduleLessonMutation(lessonId ?? '');
  const cancelMutation = useCancelLessonMutation(lessonId ?? '');

  const [mode, setMode] = useState<
    'detail' | 'reschedule' | 'status' | 'fee' | 'history'
  >('detail');
  const [subjectDraft, setSubjectDraft] = useState<string | null>(null);
  const [contentDraft, setContentDraft] = useState<string | null>(null);
  const [homeworkDraft, setHomeworkDraft] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState<string | null>(null);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');

  const [adjustStatus, setAdjustStatus] = useState<'TAUGHT' | 'ABSENT' | 'CANCELLED'>('TAUGHT');
  const [adjustReason, setAdjustReason] = useState('');
  const [statusPreview, setStatusPreview] =
    useState<PreviewStatusAdjustmentResult | null>(null);

  const [feeInput, setFeeInput] = useState('');
  const [feeReason, setFeeReason] = useState('');
  const [feePreview, setFeePreview] =
    useState<PreviewLessonFeeResult | null>(null);

  const {
    register,
    handleSubmit,
    reset: resetReschedule,
    setError: setRescheduleError,
    formState: { errors: rescheduleErrors },
  } = useForm<RescheduleLessonFormValues>({
    resolver: zodResolver(rescheduleLessonSchema),
  });

  useEffect(() => {
    if (lesson) {
      resetReschedule({
        date: toHcmDateYmd(lesson.start_at),
        start_time: toHcmTimeHm(lesson.start_at),
        end_time: toHcmTimeHm(lesson.end_at),
        reason: '',
      });
    }
  }, [lesson, resetReschedule]);

  const handleClose = () => {
    setMode('detail');
    setSubjectDraft(null);
    setContentDraft(null);
    setHomeworkDraft(null);
    setNotesDraft(null);
    setCancelOpen(false);
    setCancelReason('');
    setStatusPreview(null);
    setAdjustReason('');
    setFeePreview(null);
    setFeeReason('');
    onClose();
  };

  const subjectValue = subjectDraft ?? lesson?.subject ?? '';
  const contentValue = contentDraft ?? lesson?.lesson_content ?? '';
  const homeworkValue = homeworkDraft ?? lesson?.homework ?? '';
  const notesValue = notesDraft ?? lesson?.notes ?? '';

  const handleSaveNotes = async () => {
    if (!lesson) return;
    await updateNotesMutation.mutateAsync({
      subject: subjectValue.trim() ? subjectValue.trim() : null,
      lesson_content: contentValue.trim() ? contentValue.trim() : null,
      homework: homeworkValue.trim() ? homeworkValue.trim() : null,
      notes: notesValue.trim() ? notesValue.trim() : null,
      row_version: lesson.row_version,
    });
    setSubjectDraft(null);
    setContentDraft(null);
    setHomeworkDraft(null);
    setNotesDraft(null);
  };

  const handleConfirm = async (status: 'TAUGHT' | 'ABSENT') => {
    if (!lesson) return;
    await confirmMutation.mutateAsync({
      lessonId: lesson.id,
      payload: {
        status,
        notes: notesValue.trim() || undefined,
        row_version: lesson.row_version,
      },
    });
    setNotesDraft(null);
  };

  const openStatusMode = () => {
    if (!lesson) return;
    const nextStatus = lesson.status === 'TAUGHT' ? 'ABSENT' : 'TAUGHT';
    setAdjustStatus(nextStatus);
    setAdjustReason('');
    setStatusPreview(null);
    setMode('status');
    sessionsService
      .previewStatusAdjustment(lesson.id, {
        status: nextStatus,
        row_version: lesson.row_version,
      })
      .then(setStatusPreview)
      .catch(() => setStatusPreview(null));
  };

  const handleAdjustStatusSelect = (
    nextStatus: 'TAUGHT' | 'ABSENT' | 'CANCELLED',
  ) => {
    setAdjustStatus(nextStatus);
    if (!lesson) return;
    sessionsService
      .previewStatusAdjustment(lesson.id, {
        status: nextStatus,
        row_version: lesson.row_version,
      })
      .then(setStatusPreview)
      .catch(() => setStatusPreview(null));
  };

  const handleAdjustStatusSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lesson || !adjustReason.trim()) return;
    await adjustStatusMutation.mutateAsync({
      status: adjustStatus,
      reason: adjustReason.trim(),
      row_version: lesson.row_version,
    });
    setMode('detail');
  };

  const openFeeMode = () => {
    if (!lesson) return;
    setFeeInput(String(lesson.applied_fee ?? 0));
    setFeeReason('');
    setFeePreview(null);
    setMode('fee');
  };

  const handlePreviewFee = (val: string) => {
    setFeeInput(val);
    const num = Number(val);
    if (!lesson || !val.trim() || !Number.isFinite(num) || num < 0) {
      setFeePreview(null);
      return;
    }
    sessionsService
      .previewLessonFee(lesson.id, {
        applied_fee: num,
        row_version: lesson.row_version,
      })
      .then(setFeePreview)
      .catch(() => setFeePreview(null));
  };

  const handleUpdateFeeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lesson || !feeReason.trim()) return;
    const num = Number(feeInput);
    if (!Number.isFinite(num) || num < 0) return;
    await updateFeeMutation.mutateAsync({
      applied_fee: num,
      reason: feeReason.trim(),
      row_version: lesson.row_version,
    });
    setMode('detail');
  };

  const onRescheduleSubmit = async (values: RescheduleLessonFormValues) => {
    if (!lesson) return;
    try {
      await rescheduleMutation.mutateAsync({
        start_at: toHcmIso(values.date, values.start_time),
        end_at: toHcmIso(values.date, values.end_time),
        reason: values.reason?.trim() || undefined,
        row_version: lesson.row_version,
      });
      setMode('detail');
    } catch (error) {
      applyFormApiError(
        error,
        setRescheduleError,
        ['reason'],
        'Không thể dời lịch buổi học.',
      );
    }
  };

  const handleConfirmCancel = async () => {
    if (!lesson) return;
    await cancelMutation.mutateAsync({
      confirmed: true,
      reason: cancelReason.trim() || undefined,
      row_version: lesson.row_version,
    });
    setCancelOpen(false);
    handleClose();
  };

  const isPending = lesson?.status === 'PENDING';

  return (
    <>
      <Dialog
        open={Boolean(lessonId)}
        onOpenChange={(open) => {
          if (!open) handleClose();
        }}
        title={lesson?.student_name ? `Buổi học • ${lesson.student_name}` : 'Chi tiết buổi học'}
        code="CHI TIẾT BUỔI HỌC"
      >
        {isError ? (
          <ErrorState framed={false} message="Không thể tải buổi học. Buổi học có thể đã bị xóa hoặc không còn khả dụng." onRetry={() => refetch()} />
        ) : isLoading || !lesson ? (
          <LoadingState label="Đang tải chi tiết buổi học..." />
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-border pb-3">
              <div className="flex flex-wrap items-center gap-2">
                <LessonStatusBadge status={lesson.status} />
                <LessonSourceBadge source={lesson.source} />
              </div>
              <div className="flex flex-wrap gap-1.5">
                <Button
                  type="button"
                  size="sm"
                  variant={mode === 'detail' ? 'primary' : 'secondary'}
                  onClick={() => setMode('detail')}
                >
                  Thông tin
                </Button>
                {isPending && (
                  <Button
                    type="button"
                    size="sm"
                    variant={mode === 'reschedule' ? 'primary' : 'secondary'}
                    onClick={() => setMode('reschedule')}
                  >
                    <CalendarClock className="h-3.5 w-3.5" />
                    Dời lịch
                  </Button>
                )}
                {!isPending && (
                  <Button
                    type="button"
                    size="sm"
                    variant={mode === 'status' ? 'primary' : 'secondary'}
                    onClick={openStatusMode}
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Đổi trạng thái
                  </Button>
                )}
                {lesson.status !== 'CANCELLED' && (
                  <Button
                    type="button"
                    size="sm"
                    variant={mode === 'fee' ? 'primary' : 'secondary'}
                    onClick={openFeeMode}
                  >
                    <Coins className="h-3.5 w-3.5" />
                    Học phí
                  </Button>
                )}
                <Button
                  type="button"
                  size="sm"
                  variant={mode === 'history' ? 'primary' : 'secondary'}
                  onClick={() => setMode('history')}
                >
                  <History className="h-3.5 w-3.5" />
                  Lịch sử
                </Button>
              </div>
            </div>

            {mode === 'detail' && (
              <div className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2 border-2 border-border bg-white p-3.5 text-sm">
                  <div>
                    <div className="text-[11px] font-bold uppercase text-muted-foreground">
                      Ngày học
                    </div>
                    <div className="mt-0.5 font-semibold">
                      {formatHcmDateVi(lesson.start_at)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-bold uppercase text-muted-foreground">
                      Khung giờ
                    </div>
                    <div className="mt-0.5 font-semibold">
                      {toHcmTimeHm(lesson.start_at)} – {toHcmTimeHm(lesson.end_at)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-bold uppercase text-muted-foreground">
                      Học phí áp dụng
                    </div>
                    <div className="mt-0.5 font-semibold">
                      {formatVnd(lesson.applied_fee)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-bold uppercase text-muted-foreground">
                      Phiên bản dữ liệu
                    </div>
                    <div className="mt-0.5 font-mono text-xs">
                      v{lesson.row_version}
                    </div>
                  </div>
                  {lesson.cancel_reason && (
                    <div className="sm:col-span-2">
                      <div className="text-[11px] font-bold uppercase text-muted-foreground">
                        Lý do hủy
                      </div>
                      <div className="mt-0.5 text-sm text-[#b9384d]">
                        {lesson.cancel_reason}
                      </div>
                    </div>
                  )}
                </div>

                {isPending && (
                  <div className="flex flex-wrap items-center justify-between gap-2 border-2 border-border bg-[#fffdf6] p-3">
                    <span className="text-xs font-bold">
                      Xác nhận kết quả buổi học:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        size="sm"
                        className="bg-mint text-[#2d2540] hover:bg-mint/90"
                        loading={confirmMutation.isPending}
                        onClick={() => handleConfirm('TAUGHT')}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Đã dạy
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="pink"
                        loading={confirmMutation.isPending}
                        onClick={() => handleConfirm('ABSENT')}
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Nghỉ học
                      </Button>
                    </div>
                  </div>
                )}

                <div className="grid gap-3">
                  <Field id="lesson-detail-subject" label="Môn học">
                    <Input
                      id="lesson-detail-subject"
                      value={subjectValue}
                      onChange={(e) => setSubjectDraft(e.target.value)}
                      placeholder="Ví dụ: Đại số, Hình học, Ôn tập..."
                    />
                  </Field>

                  <Field id="lesson-detail-content" label="Nội dung buổi học">
                    <Textarea
                      id="lesson-detail-content"
                      rows={2}
                      value={contentValue}
                      onChange={(e) => setContentDraft(e.target.value)}
                      placeholder="Kiến thức đã dạy trong buổi..."
                    />
                  </Field>

                  <Field id="lesson-detail-homework" label="BTVN">
                    <Textarea
                      id="lesson-detail-homework"
                      rows={2}
                      value={homeworkValue}
                      onChange={(e) => setHomeworkDraft(e.target.value)}
                      placeholder="Bài tập về nhà..."
                    />
                  </Field>

                  <Field id="lesson-detail-notes" label="Ghi chú buổi học">
                    <Textarea
                      id="lesson-detail-notes"
                      rows={2}
                      value={notesValue}
                      onChange={(e) => setNotesDraft(e.target.value)}
                      placeholder="Nhận xét, điểm số hoặc dặn dò..."
                    />
                  </Field>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  {isPending ? (
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() => setCancelOpen(true)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Hủy buổi học
                    </Button>
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      Dùng &ldquo;Đổi trạng thái&rdquo; hoặc &ldquo;Học phí&rdquo; để điều chỉnh sau xác nhận.
                    </span>
                  )}

                  <Button
                    type="button"
                    loading={updateNotesMutation.isPending}
                    onClick={handleSaveNotes}
                  >
                    Lưu nội dung & ghi chú
                  </Button>
                </div>
              </div>
            )}

            {mode === 'status' && (
              <form onSubmit={handleAdjustStatusSubmit} className="space-y-4">
                <Field id="adjust-status" label="Trạng thái mới">
                  <SelectDropdown
                    value={adjustStatus}
                    onChange={(val) =>
                      handleAdjustStatusSelect(
                        val as 'TAUGHT' | 'ABSENT' | 'CANCELLED',
                      )
                    }
                    options={[
                      { value: 'TAUGHT', label: 'Đã dạy' },
                      { value: 'ABSENT', label: 'Nghỉ học' },
                      { value: 'CANCELLED', label: 'Đã hủy' },
                    ]}
                  />
                </Field>

                {statusPreview && (
                  <div className="border-2 border-border bg-[#fffdf6] p-3 text-xs space-y-1">
                    <div className="font-bold">Tác động dự kiến:</div>
                    <div>
                      Trạng thái:{' '}
                      <b>
                        {HISTORY_STATUS_LABELS[statusPreview.before_status] ??
                          statusPreview.before_status}
                      </b>{' '}
                      →{' '}
                      <b>
                        {HISTORY_STATUS_LABELS[statusPreview.after_status] ??
                          statusPreview.after_status}
                      </b>
                    </div>
                    <div>
                      Học phí tính:{' '}
                      <b>{formatVnd(statusPreview.before_charge_amount)}</b> →{' '}
                      <b>{formatVnd(statusPreview.after_charge_amount)}</b>
                    </div>
                  </div>
                )}

                <Field id="adjust-status-reason" label="Lý do điều chỉnh">
                  <Input
                    id="adjust-status-reason"
                    required
                    value={adjustReason}
                    onChange={(e) => setAdjustReason(e.target.value)}
                    placeholder="Nhập lý do điều chỉnh trạng thái..."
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
                  <Button type="submit" loading={adjustStatusMutation.isPending}>
                    Lưu trạng thái
                  </Button>
                </div>
              </form>
            )}

            {mode === 'fee' && (
              <form onSubmit={handleUpdateFeeSubmit} className="space-y-4">
                <Field id="adjust-fee-input" label="Học phí áp dụng mới (VNĐ)">
                  <Input
                    id="adjust-fee-input"
                    type="number"
                    min={0}
                    step={1000}
                    required
                    value={feeInput}
                    onChange={(e) => handlePreviewFee(e.target.value)}
                  />
                </Field>

                {feePreview && (
                  <div className="border-2 border-border bg-[#fffdf6] p-3 text-xs space-y-1">
                    <div className="font-bold">Tác động học phí:</div>
                    <div>
                      Mức phí buổi:{' '}
                      <b>{formatVnd(feePreview.before_applied_fee)}</b> →{' '}
                      <b>{formatVnd(feePreview.after_applied_fee)}</b>
                    </div>
                    {feePreview.after_charge_amount !== null && (
                      <div>
                        Phí tính kỳ này:{' '}
                        <b>
                          {formatVnd(feePreview.before_charge_amount ?? '0')}
                        </b>{' '}
                        → <b>{formatVnd(feePreview.after_charge_amount)}</b>
                      </div>
                    )}
                  </div>
                )}

                <Field id="adjust-fee-reason" label="Lý do điều chỉnh học phí">
                  <Input
                    id="adjust-fee-reason"
                    required
                    value={feeReason}
                    onChange={(e) => setFeeReason(e.target.value)}
                    placeholder="Ví dụ: Dạy bù thêm 30 phút..."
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
                  <Button type="submit" loading={updateFeeMutation.isPending}>
                    Lưu học phí
                  </Button>
                </div>
              </form>
            )}

            {mode === 'reschedule' && (
              <form
                onSubmit={handleSubmit(onRescheduleSubmit)}
                className="grid gap-4 sm:grid-cols-2"
              >
                <div className="sm:col-span-2">
                  <Field
                    id="reschedule-date"
                    label="Ngày mới"
                    error={rescheduleErrors.date?.message}
                  >
                    <Input id="reschedule-date" type="date" {...register('date')} />
                  </Field>
                </div>
                <Field
                  id="reschedule-start"
                  label="Giờ bắt đầu mới"
                  error={rescheduleErrors.start_time?.message}
                >
                  <Input id="reschedule-start" type="time" {...register('start_time')} />
                </Field>
                <Field
                  id="reschedule-end"
                  label="Giờ kết thúc mới"
                  error={rescheduleErrors.end_time?.message}
                >
                  <Input id="reschedule-end" type="time" {...register('end_time')} />
                </Field>
                <div className="sm:col-span-2">
                  <Field
                    id="reschedule-reason"
                    label="Lý do dời lịch"
                    error={rescheduleErrors.reason?.message}
                  >
                    <Input
                      id="reschedule-reason"
                      placeholder="Ví dụ: Học sinh bận thi..."
                      {...register('reason')}
                    />
                  </Field>
                </div>
                <div className="sm:col-span-2 flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setMode('detail')}
                  >
                    Quay lại
                  </Button>
                  <Button type="submit" loading={rescheduleMutation.isPending}>
                    Xác nhận dời lịch
                  </Button>
                </div>
              </form>
            )}

            {mode === 'history' && (
              <div className="space-y-2.5">
                {!historyData?.items.length ? (
                  <p className="text-sm text-muted-foreground">
                    Chưa có lịch sử thay đổi.
                  </p>
                ) : (
                  historyData.items.map((item) => {
                    const detailText = formatHistoryDetail(item);
                    return (
                      <div
                        key={item.id}
                        className="border-2 border-border bg-white p-3 text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2 font-bold">
                          <span>
                            {CHANGE_TYPE_LABELS[item.change_type] ?? item.change_type}
                          </span>
                          <span className="font-normal text-muted-foreground">
                            {formatHcmDateVi(item.created_at)}{' '}
                            {toHcmTimeHm(item.created_at)}
                          </span>
                        </div>
                        {detailText && (
                          <div className="text-muted-foreground">{detailText}</div>
                        )}
                        {item.reason && (
                          <div className="text-foreground">Lý do: {item.reason}</div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        )}
      </Dialog>

      <ConfirmDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        title="Hủy buổi học này?"
        description="Buổi học sẽ chuyển sang trạng thái Đã hủy và không tính học phí."
        confirmLabel="Xác nhận hủy"
        loading={cancelMutation.isPending}
        onConfirm={handleConfirmCancel}
      />
    </>
  );
}
