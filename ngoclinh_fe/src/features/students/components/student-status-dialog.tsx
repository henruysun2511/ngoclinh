'use client';

import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input, Textarea } from '@/components/ui/input';
import { SelectDropdown } from '@/components/ui/select';
import { applyFormApiError } from '@/lib/form-error';
import {
  studentStatusSchema,
  type StudentStatusFormValues,
} from '../schemas/student.schema';
import { useAddStudentStatusMutation } from '../queries/useStudentsQuery';
import type { Student, StudentStatus } from '../types/student.types';

function todayInputValue() {
  return new Date().toLocaleDateString('en-CA');
}

export function StudentStatusDialog({
  open,
  onOpenChange,
  student,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student: Student;
}) {
  const statusMutation = useAddStudentStatusMutation(student.id);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<StudentStatusFormValues>({
    resolver: zodResolver(studentStatusSchema),
    defaultValues: {
      status: student.current_status,
      effective_from: todayInputValue(),
      reason: '',
    },
  });

  const loading = isSubmitting || statusMutation.isPending;

  function handleOpenChange(nextOpen: boolean) {
    if (loading) return;
    if (!nextOpen) reset();
    onOpenChange(nextOpen);
  }

  async function onSubmit(values: StudentStatusFormValues) {
    try {
      await statusMutation.mutateAsync({
        status: values.status,
        effective_from: values.effective_from,
        reason: values.reason || null,
        row_version: student.row_version,
      });
      reset();
      onOpenChange(false);
    } catch (error) {
      applyFormApiError(
        error,
        setError,
        ['status', 'effective_from', 'reason'],
        'Không thể cập nhật trạng thái.',
      );
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
      code="TRẠNG THÁI HỌC SINH"
      title={`Đổi trạng thái: ${student.full_name}`}
      description="Ghi nhận trạng thái mới theo ngày hiệu lực. Lịch sử cũ vẫn được giữ nguyên."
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
          <Button type="submit" form="student-status-form" loading={loading}>
            Lưu trạng thái
          </Button>
        </>
      }
    >
      <form
        id="student-status-form"
        method="post"
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="grid gap-4"
      >
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <Field
            id="stu-status"
            label="Trạng thái mới"
            error={errors.status?.message}
          >
            <Controller
              control={control}
              name="status"
              render={({ field }) => (
                <SelectDropdown
                  id="stu-status"
                  value={field.value}
                  onChange={(v) => field.onChange(v as StudentStatus)}
                  options={[
                    { value: 'ACTIVE', label: 'Đang học' },
                    { value: 'PAUSED', label: 'Tạm nghỉ' },
                    { value: 'STOPPED', label: 'Ngừng học' },
                  ]}
                />
              )}
            />
          </Field>

          <Field
            id="stu-effective_from"
            label="Ngày hiệu lực"
            error={errors.effective_from?.message}
          >
            <Input
              id="stu-effective_from"
              type="date"
              aria-invalid={!!errors.effective_from}
              {...register('effective_from')}
            />
          </Field>
        </div>

        <Field
          id="stu-status-reason"
          label="Lý do thay đổi"
          error={errors.reason?.message}
        >
          <Textarea
            id="stu-status-reason"
            placeholder="Ví dụ: Nghỉ hè, tạm hoãn ôn thi..."
            aria-invalid={!!errors.reason}
            {...register('reason')}
          />
        </Field>

        {errors.root?.message && (
          <p role="alert" className="text-sm font-semibold text-destructive">
            {errors.root.message}
          </p>
        )}
      </form>
    </Dialog>
  );
}
