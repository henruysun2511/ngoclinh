'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input, Textarea } from '@/components/ui/input';
import { applyFormApiError } from '@/lib/form-error';
import {
  studentFeeRateSchema,
  type StudentFeeRateFormValues,
} from '../schemas/student.schema';
import { useAddStudentFeeRateMutation } from '../queries/useStudentsQuery';
import type { Student } from '../types/student.types';
import { formatVnd } from './student-status-badge';

function todayInputValue() {
  return new Date().toLocaleDateString('en-CA');
}

export function StudentFeeDialog({
  open,
  onOpenChange,
  student,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student: Student;
}) {
  const feeMutation = useAddStudentFeeRateMutation(student.id);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<StudentFeeRateFormValues>({
    resolver: zodResolver(studentFeeRateSchema),
    defaultValues: {
      amount: student.current_fee_amount ?? '',
      valid_from: todayInputValue(),
      reason: '',
    },
  });

  const loading = isSubmitting || feeMutation.isPending;

  function handleOpenChange(nextOpen: boolean) {
    if (loading) return;
    if (!nextOpen) reset();
    onOpenChange(nextOpen);
  }

  async function onSubmit(values: StudentFeeRateFormValues) {
    try {
      await feeMutation.mutateAsync({
        amount: Number(values.amount),
        valid_from: values.valid_from,
        reason: values.reason || null,
        row_version: student.row_version,
      });
      reset();
      onOpenChange(false);
    } catch (error) {
      applyFormApiError(
        error,
        setError,
        ['amount', 'valid_from', 'reason'],
        'Không thể thiết lập mức học phí.',
      );
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
      code="MỨC HỌC PHÍ"
      title={`Thiết lập mức phí: ${student.full_name}`}
      description={`Mức hiện hành: ${formatVnd(student.current_fee_amount)}. Mức mới không hồi tố buổi đã xác nhận hoặc bảng đã chốt.`}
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
          <Button type="submit" form="student-fee-form" loading={loading}>
            Lưu mức phí
          </Button>
        </>
      }
    >
      <form
        id="student-fee-form"
        method="post"
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="grid gap-4"
      >
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <Field
            id="stu-fee-amount"
            label="Mức học phí / buổi (VND)"
            error={errors.amount?.message}
          >
            <Input
              id="stu-fee-amount"
              type="number"
              min={0}
              placeholder="200000"
              aria-invalid={!!errors.amount}
              {...register('amount')}
            />
          </Field>

          <Field
            id="stu-fee-valid_from"
            label="Áp dụng từ ngày"
            error={errors.valid_from?.message}
          >
            <Input
              id="stu-fee-valid_from"
              type="date"
              aria-invalid={!!errors.valid_from}
              {...register('valid_from')}
            />
          </Field>
        </div>

        <Field
          id="stu-fee-reason"
          label="Lý do điều chỉnh"
          error={errors.reason?.message}
        >
          <Textarea
            id="stu-fee-reason"
            placeholder="Ví dụ: Lên lớp mới, điều chỉnh theo năm học..."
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
