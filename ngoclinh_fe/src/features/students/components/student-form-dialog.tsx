'use client';

import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertTriangle, Camera, Trash2, User } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input, Textarea } from '@/components/ui/input';
import {
  useMediaLifecycle,
  type MediaSelection,
} from '@/features/media/hooks/useMediaLifecycle';
import { applyFormApiError } from '@/lib/form-error';
import {
  studentFormSchema,
  type StudentFormValues,
} from '../schemas/student.schema';
import {
  useCreateStudentMutation,
  useUpdateStudentMutation,
} from '../queries/useStudentsQuery';
import { studentService } from '../services/student.service';
import type { Student } from '../types/student.types';

function todayInputValue() {
  return new Date().toLocaleDateString('en-CA');
}

export function StudentFormDialog({
  open,
  onOpenChange,
  student,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student?: Student;
}) {
  const isEdit = !!student;
  const createMutation = useCreateStudentMutation();
  const updateMutation = useUpdateStudentMutation(student?.id ?? '');
  const [duplicateWarning, setDuplicateWarning] = useState<string | null>(null);
  const [acknowledgedDuplicate, setAcknowledgedDuplicate] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [avatarSelection, setAvatarSelection] = useState<MediaSelection | null>(
    null,
  );

  const avatarController = useMediaLifecycle({
    initialKey: student?.avatar_key ?? null,
    onChange: (next) => setAvatarSelection(next),
  });

  const { rollback } = avatarController;
  useEffect(() => {
    return () => {
      void rollback();
    };
  }, [rollback]);

  const currentAvatarUrl = avatarSelection
    ? avatarSelection.url
    : (student?.avatar_url ?? null);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      await avatarController.upload(file);
      toast.success('Đã tải ảnh học sinh lên.');
    } catch {
      // Lỗi đã được useUploadMediaMutation thông báo qua toast
    }
  }

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<StudentFormValues>({
    resolver: zodResolver(studentFormSchema),
    defaultValues: {
      full_name: student?.full_name ?? '',
      class_name: student?.class_name ?? '',
      subject: student?.subject ?? '',
      start_date: student?.start_date ?? todayInputValue(),
      student_phone: student?.student_phone ?? '',
      student_email: student?.student_email ?? '',
      guardian_name: student?.guardian_name ?? '',
      guardian_phone: student?.guardian_phone ?? '',
      guardian_email: student?.guardian_email ?? '',
      notes: student?.notes ?? '',
      initial_fee_amount: '',
      initial_fee_valid_from: todayInputValue(),
    },
  });

  const loading =
    isSubmitting ||
    createMutation.isPending ||
    updateMutation.isPending ||
    avatarController.isUploading;

  function handleOpenChange(nextOpen: boolean) {
    if (loading) return;
    if (!nextOpen) {
      void avatarController.rollback();
      setAvatarSelection(null);
      reset();
      setDuplicateWarning(null);
      setAcknowledgedDuplicate(false);
    }
    onOpenChange(nextOpen);
  }

  async function onSubmit(values: StudentFormValues) {
    try {
      const avatarPatch = avatarSelection
        ? {
            avatar_url: avatarSelection.url,
            avatar_key: avatarSelection.key,
          }
        : {};

      if (isEdit && student) {
        await updateMutation.mutateAsync({
          full_name: values.full_name,
          class_name: values.class_name || null,
          subject: values.subject || null,
          start_date: values.start_date || null,
          student_phone: values.student_phone || null,
          student_email: values.student_email || null,
          guardian_name: values.guardian_name || null,
          guardian_phone: values.guardian_phone || null,
          guardian_email: values.guardian_email || null,
          notes: values.notes || null,
          ...avatarPatch,
          row_version: student.row_version,
        });
      } else {
        if (!acknowledgedDuplicate) {
          const check = await studentService.duplicateCheck({
            full_name: values.full_name,
            student_phone: values.student_phone || null,
            guardian_phone: values.guardian_phone || null,
            student_email: values.student_email || null,
            guardian_email: values.guardian_email || null,
          });
          if (check.matches.length > 0 && check.warning) {
            setDuplicateWarning(check.warning);
            setAcknowledgedDuplicate(true);
            return;
          }
        }

        await createMutation.mutateAsync({
          full_name: values.full_name,
          class_name: values.class_name || null,
          subject: values.subject || null,
          start_date: values.start_date || null,
          student_phone: values.student_phone || null,
          student_email: values.student_email || null,
          guardian_name: values.guardian_name || null,
          guardian_phone: values.guardian_phone || null,
          guardian_email: values.guardian_email || null,
          notes: values.notes || null,
          ...avatarPatch,
          ...(values.initial_fee_amount !== ''
            ? {
                initial_fee: {
                  amount: Number(values.initial_fee_amount),
                  valid_from:
                    values.initial_fee_valid_from ||
                    values.start_date ||
                    todayInputValue(),
                },
              }
            : {}),
        });
      }

      avatarController.commit();
      setAvatarSelection(null);
      reset();
      setDuplicateWarning(null);
      setAcknowledgedDuplicate(false);
      onOpenChange(false);
    } catch (error) {
      applyFormApiError(
        error,
        setError,
        [
          'full_name',
          'class_name',
          'subject',
          'start_date',
          'student_phone',
          'student_email',
          'guardian_name',
          'guardian_phone',
          'guardian_email',
          'notes',
        ],
        isEdit ? 'Không thể cập nhật học sinh.' : 'Không thể thêm học sinh.',
      );
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
      wide
      code={isEdit ? 'CẬP NHẬT HỒ SƠ' : 'HỒ SƠ MỚI'}
      title={isEdit ? `Sửa hồ sơ: ${student.full_name}` : 'Thêm học sinh mới'}
      description={
        isEdit
          ? 'Cập nhật thông tin cá nhân và liên hệ phụ huynh của học sinh.'
          : 'Tạo hồ sơ học sinh mới. Trạng thái ban đầu mặc định là Đang học.'
      }
      footer={
        <>
          <Button
            type="button"
            variant="secondary"
            disabled={loading}
            onClick={() => handleOpenChange(false)}
          >
            Đóng
          </Button>
          <Button type="submit" form="student-form" loading={loading}>
            {duplicateWarning
              ? 'Vẫn thêm học sinh'
              : isEdit
                ? 'Lưu thay đổi'
                : 'Thêm học sinh'}
          </Button>
        </>
      }
    >
      <form
        id="student-form"
        method="post"
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 gap-3.5 sm:grid-cols-2"
      >
        <div className="flex flex-wrap items-center gap-4 rounded-xl border-2 border-border bg-cream/70 p-3 sm:col-span-2">
          <div className="group relative size-20 shrink-0 overflow-hidden rounded-xl border-2 border-[#2d2540] bg-mint/40 shadow-[3px_3px_0_var(--pink)]">
            {currentAvatarUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={currentAvatarUrl}
                alt={`Ảnh đại diện ${student?.full_name || 'học sinh'}`}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="grid h-full w-full place-items-center text-[#2d2540]/60">
                <User className="size-8" aria-hidden="true" />
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              aria-label="Chọn ảnh đại diện học sinh"
              className="hidden"
              onChange={(e) => void handleFileChange(e)}
            />

            <div
              className={`absolute inset-0 flex items-center justify-center bg-[#2d2540]/60 transition-opacity ${
                avatarController.isUploading
                  ? 'opacity-100'
                  : 'opacity-0 group-focus-within:opacity-100 group-hover:opacity-100'
              }`}
            >
              {avatarController.isUploading ? (
                <span
                  className="state-spinner small border-white/40! border-t-white!"
                  aria-hidden="true"
                />
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="grid size-8 place-items-center rounded-full border border-[#2d2540] bg-primary text-[#2d2540] shadow-[2px_2px_0_#2d2540]"
                  title={currentAvatarUrl ? 'Đổi ảnh' : 'Tải ảnh'}
                  aria-label={currentAvatarUrl ? 'Đổi ảnh' : 'Tải ảnh'}
                >
                  <Camera className="size-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          <div className="min-w-0 flex-1 space-y-2">
            <div>
              <p className="text-xs font-extrabold text-foreground">
                Ảnh đại diện học sinh
              </p>
              <p className="text-[11px] text-muted-foreground">
                Hỗ trợ JPG, PNG, WEBP, GIF. Di chuột vào ảnh hoặc bấm nút bên dưới để tải lên.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="secondary"
                disabled={avatarController.isUploading}
                onClick={() => fileInputRef.current?.click()}
              >
                <Camera className="size-3.5" aria-hidden="true" />
                {currentAvatarUrl ? 'Đổi ảnh' : 'Tải ảnh'}
              </Button>
              {currentAvatarUrl && (
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  disabled={avatarController.isUploading}
                  onClick={() => void avatarController.remove()}
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                  Xóa ảnh
                </Button>
              )}
            </div>
          </div>
        </div>

        <Field
          id="stu-full_name"
          label="Họ và tên *"
          error={errors.full_name?.message}
        >
          <Input
            id="stu-full_name"
            placeholder="Nguyễn Minh An"
            aria-invalid={!!errors.full_name}
            {...register('full_name')}
          />
        </Field>

        <Field
          id="stu-class_name"
          label="Lớp"
          error={errors.class_name?.message}
        >
          <Input
            id="stu-class_name"
            placeholder="7A"
            aria-invalid={!!errors.class_name}
            {...register('class_name')}
          />
        </Field>

        <Field
          id="stu-subject"
          label="Môn học"
          error={errors.subject?.message}
        >
          <Input
            id="stu-subject"
            placeholder="Tiếng Anh mất gốc"
            aria-invalid={!!errors.subject}
            {...register('subject')}
          />
        </Field>

        <Field
          id="stu-start_date"
          label="Ngày bắt đầu"
          error={errors.start_date?.message}
        >
          <Input
            id="stu-start_date"
            type="date"
            aria-invalid={!!errors.start_date}
            {...register('start_date')}
          />
        </Field>

        <Field
          id="stu-student_phone"
          label="Điện thoại học sinh"
          error={errors.student_phone?.message}
        >
          <Input
            id="stu-student_phone"
            type="tel"
            placeholder="0901234567"
            aria-invalid={!!errors.student_phone}
            {...register('student_phone')}
          />
        </Field>

        <Field
          id="stu-student_email"
          label="Email học sinh"
          error={errors.student_email?.message}
        >
          <Input
            id="stu-student_email"
            type="email"
            placeholder="hocsinh@example.com"
            aria-invalid={!!errors.student_email}
            {...register('student_email')}
          />
        </Field>

        <Field
          id="stu-guardian_name"
          label="Tên phụ huynh / liên hệ"
          error={errors.guardian_name?.message}
        >
          <Input
            id="stu-guardian_name"
            placeholder="Chị Hương"
            aria-invalid={!!errors.guardian_name}
            {...register('guardian_name')}
          />
        </Field>

        <Field
          id="stu-guardian_phone"
          label="Điện thoại phụ huynh"
          error={errors.guardian_phone?.message}
        >
          <Input
            id="stu-guardian_phone"
            type="tel"
            placeholder="0912345678"
            aria-invalid={!!errors.guardian_phone}
            {...register('guardian_phone')}
          />
        </Field>

        <div className="sm:col-span-2">
          <Field
            id="stu-guardian_email"
            label="Email phụ huynh"
            error={errors.guardian_email?.message}
          >
            <Input
              id="stu-guardian_email"
              type="email"
              placeholder="phuhuynh@example.com"
              aria-invalid={!!errors.guardian_email}
              {...register('guardian_email')}
            />
          </Field>
        </div>

        {!isEdit && (
          <>
            <Field
              id="stu-initial_fee_amount"
              label="Mức học phí / buổi (VND)"
              hint="Tùy chọn. Có thể thiết lập sau."
              error={errors.initial_fee_amount?.message}
            >
              <Input
                id="stu-initial_fee_amount"
                type="number"
                min={0}
                placeholder="200000"
                aria-invalid={!!errors.initial_fee_amount}
                {...register('initial_fee_amount')}
              />
            </Field>
            <Field
              id="stu-initial_fee_valid_from"
              label="Áp dụng mức phí từ ngày"
              error={errors.initial_fee_valid_from?.message}
            >
              <Input
                id="stu-initial_fee_valid_from"
                type="date"
                aria-invalid={!!errors.initial_fee_valid_from}
                {...register('initial_fee_valid_from')}
              />
            </Field>
          </>
        )}

        <div className="sm:col-span-2">
          <Field id="stu-notes" label="Ghi chú" error={errors.notes?.message}>
            <Textarea
              id="stu-notes"
              placeholder="Mục tiêu học tập, lưu ý riêng..."
              aria-invalid={!!errors.notes}
              {...register('notes')}
            />
          </Field>
        </div>

        {duplicateWarning && (
          <div
            role="status"
            className="flex items-start gap-2.5 border-2 border-border bg-primary/25 p-3 text-xs font-semibold sm:col-span-2"
          >
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <span>
              {duplicateWarning} Nếu đúng là học sinh khác, bấm{' '}
              <b>Vẫn thêm học sinh</b> để xác nhận lưu.
            </span>
          </div>
        )}

        {errors.root?.message && (
          <p
            role="alert"
            className="text-sm font-semibold text-destructive sm:col-span-2"
          >
            {errors.root.message}
          </p>
        )}
      </form>
    </Dialog>
  );
}
