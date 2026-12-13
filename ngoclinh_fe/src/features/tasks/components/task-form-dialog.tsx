'use client';

import { useState } from 'react';
import { Controller, useFieldArray, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowDown,
  ArrowUp,
  Bell,
  Link2,
  ListChecks,
  Plus,
  Trash2,
} from 'lucide-react';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input, Textarea } from '@/components/ui/input';
import { SelectDropdown } from '@/components/ui/select';
import { applyFormApiError } from '@/lib/form-error';
import {
  formatHcmDateVi,
  toHcmDateYmd,
  toHcmIso,
  toHcmTimeHm,
} from '@/features/schedule/components/lesson-status-badge';
import { useLessonsQuery } from '@/features/schedule/queries/useScheduleQuery';
import {
  useStudentDetailQuery,
  useStudentsQuery,
} from '@/features/students/queries/useStudentsQuery';
import { useSaveTaskMutation } from '../queries/useTasksQuery';
import { taskFormSchema, type TaskFormValues } from '../schemas/task.schema';
import type {
  TaskDetail,
  TaskInput,
  TaskReminderInput,
} from '../types/tasks.types';
import { TASK_CATEGORIES, TASK_PRIORITIES } from './task-meta';

interface ReminderDraft {
  kind: 'BEFORE_DUE' | 'AT';
  offset: string;
  time: string;
}

export function TaskFormDialog({
  task,
  onClose,
  onSaved,
}: {
  task?: TaskDetail;
  onClose: () => void;
  onSaved?: (id: string) => void;
}) {
  const save = useSaveTaskMutation(task?.id);
  const [requestKey] = useState(() => crypto.randomUUID());
  const [pastInput, setPastInput] = useState<TaskInput | null>(null);
  const [studentSearch, setStudentSearch] = useState('');
  const [studentPage, setStudentPage] = useState(1);
  const [studentChange, setStudentChange] = useState<string | null>(null);
  const [lessonDate, setLessonDate] = useState(
    task?.lesson
      ? toHcmDateYmd(task.lesson.start_at)
      : toHcmDateYmd(new Date()),
  );
  const [remindersChanged, setRemindersChanged] = useState(false);
  const [reminders, setReminders] = useState<ReminderDraft[]>(() =>
    (task?.reminders ?? [])
      .filter((item) => item.status !== 'SENT')
      .map((item) => ({
        kind: item.kind,
        offset: String(item.offset_minutes ?? 30),
        time: item.remind_at
          ? `${toHcmDateYmd(item.remind_at)}T${toHcmTimeHm(item.remind_at)}`
          : '',
      })),
  );
  const {
    register,
    control,
    handleSubmit,
    getValues,
    setValue,
    setError,
    formState: { errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: task?.title ?? '',
      description: task?.description ?? '',
      status: task?.status === 'IN_PROGRESS' ? 'IN_PROGRESS' : 'TODO',
      priority: task?.priority ?? 'MEDIUM',
      category: task?.category ?? 'OTHER',
      start_date: task?.start_date ?? '',
      due_kind: task?.due_kind ?? 'NONE',
      due_date: task?.due_date ?? '',
      due_time:
        task?.due_kind === 'DATETIME' && task.due_at
          ? toHcmTimeHm(task.due_at)
          : '18:00',
      student_id: task?.student_id ?? '',
      lesson_id: task?.lesson_id ?? '',
      checklist: (task?.checklist ?? []).map(({ id, content, is_done }) => ({
        id,
        content,
        is_done,
      })),
    },
  });
  const checklist = useFieldArray({
    control,
    name: 'checklist',
    keyName: 'fieldKey',
  });
  const [studentId, lessonId, dueKind] = useWatch({
    control,
    name: ['student_id', 'lesson_id', 'due_kind'],
  });
  const students = useStudentsQuery({
    q: studentSearch || undefined,
    page: studentPage,
    page_size: 20,
  });
  const selectedStudent = useStudentDetailQuery(studentId || '');
  const tomorrow = new Date(
    new Date(`${lessonDate}T00:00:00+07:00`).getTime() + 86400000,
  ).toISOString();
  const lessons = useLessonsQuery(
    {
      from: `${lessonDate}T00:00:00+07:00`,
      to: tomorrow,
      student_id: studentId || undefined,
    },
    Boolean(studentId && lessonDate),
  );
  const studentOptions = (students.data?.items ?? []).map((item) => ({
    value: item.id,
    label: item.full_name,
  }));
  if (
    selectedStudent.data &&
    !studentOptions.some((item) => item.value === selectedStudent.data.id)
  )
    studentOptions.unshift({
      value: selectedStudent.data.id,
      label: selectedStudent.data.full_name,
    });
  if (
    task?.student_id &&
    !studentOptions.some((item) => item.value === task.student_id)
  )
    studentOptions.unshift({
      value: task.student_id,
      label: task.student_name ?? 'Học sinh đã liên kết',
    });
  const lessonOptions = (lessons.data ?? []).map((item) => ({
    value: item.id,
    label: `${formatHcmDateVi(item.start_at)} · ${toHcmTimeHm(item.start_at)}–${toHcmTimeHm(item.end_at)}${item.status === 'CANCELLED' ? ' · Đã hủy' : ''}`,
  }));
  if (
    task?.lesson &&
    studentId === task.student_id &&
    !lessonOptions.some((item) => item.value === task.lesson!.id)
  )
    lessonOptions.unshift({
      value: task.lesson.id,
      label: `${formatHcmDateVi(task.lesson.start_at)} · ${toHcmTimeHm(task.lesson.start_at)} (đang liên kết)`,
    });

  function changeReminders(next: ReminderDraft[]) {
    setReminders(next);
    setRemindersChanged(true);
  }

  async function persist(input: TaskInput) {
    try {
      const result = await save.mutateAsync({
        input,
        row_version: task?.row_version,
        request_key: requestKey,
        status: getValues('status'),
      });
      setPastInput(null);
      onSaved?.(result.id);
      onClose();
    } catch (error) {
      setPastInput(null);
      applyFormApiError(
        error,
        setError,
        ['title', 'description', 'due_date', 'student_id', 'lesson_id'],
        'Không thể lưu công việc.',
      );
    }
  }

  const submit = async (values: TaskFormValues) => {
    const dueAt =
      values.due_kind === 'NONE'
        ? null
        : values.due_kind === 'DATE'
          ? `${values.due_date}T23:59:59.999+07:00`
          : toHcmIso(values.due_date, values.due_time);
    const nextReminders: TaskReminderInput[] = reminders.map((item) =>
      item.kind === 'BEFORE_DUE'
        ? { kind: item.kind, offset_minutes: Number(item.offset) }
        : {
            kind: item.kind,
            remind_at: item.time ? `${item.time}:00+07:00` : undefined,
          },
    );
    if (remindersChanged || !task) {
      for (const item of nextReminders) {
        const instant =
          item.kind === 'AT'
            ? item.remind_at
              ? new Date(item.remind_at)
              : null
            : dueAt
              ? new Date(
                  new Date(dueAt).getTime() -
                    (item.offset_minutes ?? 0) * 60000,
                )
              : null;
        if (
          !instant ||
          !Number.isFinite(instant.getTime()) ||
          instant <= new Date() ||
          (item.kind === 'BEFORE_DUE' &&
            (!Number.isInteger(item.offset_minutes) ||
              item.offset_minutes! < 0))
        ) {
          setError('root', {
            message:
              'Lịch nhắc cần thời điểm hợp lệ trong tương lai. Nhắc trước hạn cần có thời hạn.',
          });
          return;
        }
      }
    }
    const input: TaskInput = {
      title: values.title,
      description: values.description,
      priority: values.priority,
      category: values.category,
      start_date: values.start_date || null,
      due_kind: values.due_kind,
      due_date: values.due_kind !== 'NONE' ? values.due_date : null,
      due_at: values.due_kind === 'DATETIME' ? dueAt : null,
      student_id: values.student_id || null,
      lesson_id: values.lesson_id || null,
      checklist: values.checklist,
      ...(remindersChanged || !task ? { reminders: nextReminders } : {}),
    };
    const deadline =
      values.due_kind === 'DATE'
        ? new Date(`${values.due_date}T23:59:59.999+07:00`)
        : dueAt
          ? new Date(dueAt)
          : null;
    if (deadline && deadline < new Date()) {
      setPastInput(input);
      return;
    }
    await persist(input);
  };

  return (
    <>
      <Dialog
        open
        onOpenChange={(open) => {
          if (!open && !save.isPending) onClose();
        }}
        title={task ? 'Chỉnh sửa công việc' : 'Một việc mới, một bước tiến'}
        code="SỔ CÔNG VIỆC"
        wide
        footer={
          <>
            <Button
              variant="secondary"
              disabled={save.isPending}
              onClick={onClose}
            >
              Quay lại
            </Button>
            <Button type="submit" form="task-form" loading={save.isPending}>
              {task ? 'Lưu thay đổi' : 'Thêm công việc'}
            </Button>
          </>
        }
      >
        <form
          id="task-form"
          onSubmit={handleSubmit(submit)}
          className="grid gap-4 sm:grid-cols-2"
        >
          <div className="sm:col-span-2">
            <Field
              id="task-title"
              label="Tên công việc"
              error={errors.title?.message}
            >
              <Input
                id="task-title"
                autoFocus
                maxLength={150}
                placeholder="Ví dụ: Chuẩn bị giáo án cho buổi học tới"
                {...register('title')}
              />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field
              id="task-description"
              label="Ghi chú / mô tả"
              error={errors.description?.message}
            >
              <Textarea
                id="task-description"
                rows={3}
                maxLength={3000}
                placeholder="Những điều cần nhớ…"
                {...register('description')}
              />
            </Field>
          </div>
          <Field id="task-category" label="Danh mục">
            <Controller
              control={control}
              name="category"
              render={({ field }) => (
                <SelectDropdown
                  id="task-category"
                  options={TASK_CATEGORIES}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </Field>
          <Field id="task-priority" label="Mức ưu tiên">
            <Controller
              control={control}
              name="priority"
              render={({ field }) => (
                <SelectDropdown
                  id="task-priority"
                  options={TASK_PRIORITIES}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </Field>
          {!task && (
            <Field id="task-status" label="Trạng thái ban đầu">
              <Controller
                control={control}
                name="status"
                render={({ field }) => (
                  <SelectDropdown
                    id="task-status"
                    options={[
                      { value: 'TODO', label: 'Cần làm' },
                      { value: 'IN_PROGRESS', label: 'Đang làm' },
                    ]}
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            </Field>
          )}
          <Field id="task-start" label="Ngày bắt đầu (tùy chọn)">
            <Input id="task-start" type="date" {...register('start_date')} />
          </Field>
          <Field id="task-due-kind" label="Thời hạn">
            <Controller
              control={control}
              name="due_kind"
              render={({ field }) => (
                <SelectDropdown
                  id="task-due-kind"
                  options={[
                    { value: 'NONE', label: 'Chưa đặt hạn' },
                    { value: 'DATE', label: 'Hết một ngày' },
                    { value: 'DATETIME', label: 'Ngày và giờ cụ thể' },
                  ]}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </Field>
          {dueKind !== 'NONE' && (
            <Field
              id="task-due-date"
              label="Ngày hết hạn"
              error={errors.due_date?.message}
              hint={
                dueKind === 'DATE'
                  ? 'Có hiệu lực đến hết ngày, theo giờ Việt Nam.'
                  : undefined
              }
            >
              <Input id="task-due-date" type="date" {...register('due_date')} />
            </Field>
          )}
          {dueKind === 'DATETIME' && (
            <Field
              id="task-due-time"
              label="Giờ hết hạn"
              error={errors.due_time?.message}
            >
              <Input id="task-due-time" type="time" {...register('due_time')} />
            </Field>
          )}

          <details
            className="border-2 border-border bg-background p-3 sm:col-span-2"
            open={Boolean(task?.student_id)}
          >
            <summary className="cursor-pointer text-sm font-bold">
              <Link2 className="mr-2 inline size-4" />
              Liên kết học sinh / buổi học
            </summary>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <Field id="task-student-search" label="Tìm học sinh">
                  <Input
                    id="task-student-search"
                    placeholder="Nhập tên học sinh…"
                    value={studentSearch}
                    onChange={(event) => {
                      setStudentSearch(event.target.value);
                      setStudentPage(1);
                    }}
                  />
                </Field>
                <SelectDropdown
                  value={studentId}
                  options={[
                    { value: '', label: 'Không liên kết học sinh' },
                    ...studentOptions,
                  ]}
                  onChange={(value) => {
                    if (lessonId && value !== studentId) {
                      setStudentChange(value);
                      return;
                    }
                    setValue('student_id', value);
                    setValue('lesson_id', '');
                  }}
                  placeholder="Chọn học sinh"
                />
                {students.isError && (
                  <p role="alert" className="text-xs text-destructive">
                    Không tải được học sinh.{' '}
                    <button
                      type="button"
                      className="underline"
                      onClick={() => students.refetch()}
                    >
                      Thử lại
                    </button>
                  </p>
                )}
                <div className="flex items-center gap-2 text-[11px]">
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={studentPage <= 1}
                    onClick={() => setStudentPage(studentPage - 1)}
                  >
                    Trước
                  </Button>
                  <span>Trang {studentPage}</span>
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={
                      !students.data || studentPage * 20 >= students.data.total
                    }
                    onClick={() => setStudentPage(studentPage + 1)}
                  >
                    Sau
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                <Field id="task-lesson-date" label="Tìm buổi học theo ngày">
                  <Input
                    id="task-lesson-date"
                    type="date"
                    value={lessonDate}
                    onChange={(event) => {
                      if (event.target.value) setLessonDate(event.target.value);
                    }}
                    disabled={!studentId}
                  />
                </Field>
                <SelectDropdown
                  value={lessonId}
                  options={[
                    { value: '', label: 'Không liên kết buổi học' },
                    ...lessonOptions,
                  ]}
                  disabled={!studentId}
                  onChange={(value) => setValue('lesson_id', value)}
                  placeholder="Chọn buổi học"
                />
                {lessons.isError && (
                  <p role="alert" className="text-xs text-destructive">
                    Không tải được buổi học.{' '}
                    <button
                      type="button"
                      className="underline"
                      onClick={() => lessons.refetch()}
                    >
                      Thử lại
                    </button>
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  Liên kết để tham khảo và mở đúng buổi học khi cần.
                </p>
              </div>
            </div>
          </details>

          <details
            className="border-2 border-border bg-background p-3 sm:col-span-2"
            open={checklist.fields.length > 0}
          >
            <summary className="cursor-pointer text-sm font-bold">
              <ListChecks className="mr-2 inline size-4" />
              Checklist · {checklist.fields.length}/100 mục
            </summary>
            <div className="mt-3 space-y-2">
              {checklist.fields.map((item, index) => (
                <div key={item.fieldKey}>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      aria-label={`Hoàn thành mục ${index + 1}`}
                      {...register(`checklist.${index}.is_done`)}
                      className="size-4 accent-[var(--pink-strong)]"
                    />
                    <Input
                      aria-label={`Nội dung mục ${index + 1}`}
                      maxLength={200}
                      {...register(`checklist.${index}.content`)}
                    />
                    <Button
                      size="icon"
                      variant="ghost"
                      disabled={index === 0}
                      aria-label={`Đưa mục ${index + 1} lên`}
                      onClick={() => checklist.move(index, index - 1)}
                    >
                      <ArrowUp />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      disabled={index === checklist.fields.length - 1}
                      aria-label={`Đưa mục ${index + 1} xuống`}
                      onClick={() => checklist.move(index, index + 1)}
                    >
                      <ArrowDown />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      aria-label={`Xóa mục ${index + 1}`}
                      onClick={() => checklist.remove(index)}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                  {errors.checklist?.[index]?.content && (
                    <p role="alert" className="text-xs text-destructive">
                      {errors.checklist[index]?.content?.message}
                    </p>
                  )}
                </div>
              ))}
              <Button
                size="sm"
                variant="secondary"
                disabled={checklist.fields.length >= 100}
                onClick={() =>
                  checklist.append({ content: '', is_done: false })
                }
              >
                <Plus />
                Thêm mục
              </Button>
            </div>
          </details>

          <details
            className="border-2 border-border bg-background p-3 sm:col-span-2"
            open={reminders.length > 0}
          >
            <summary className="cursor-pointer text-sm font-bold">
              <Bell className="mr-2 inline size-4" />
              Nhắc trong ứng dụng ·{' '}
              {reminders.length ? `${reminders.length} mốc` : 'Đang tắt'}
            </summary>
            <div className="mt-3 space-y-3">
              {reminders.map((item, index) => (
                <div key={index} className="flex flex-wrap items-center gap-2">
                  <div className="w-[160px]">
                    <SelectDropdown
                      value={item.kind}
                      options={[
                        { value: 'BEFORE_DUE', label: 'Trước hạn (phút)' },
                        { value: 'AT', label: 'Thời điểm cụ thể' },
                      ]}
                      onChange={(value) =>
                        changeReminders(
                          reminders.map((entry, i) =>
                            i === index
                              ? {
                                  ...entry,
                                  kind: value as ReminderDraft['kind'],
                                }
                              : entry,
                          ),
                        )
                      }
                    />
                  </div>
                  <Input
                    aria-label={`Thời gian nhắc ${index + 1}`}
                    className="w-full flex-1 sm:w-auto"
                    type={item.kind === 'AT' ? 'datetime-local' : 'number'}
                    min={item.kind === 'BEFORE_DUE' ? 0 : undefined}
                    max={item.kind === 'BEFORE_DUE' ? 525600 : undefined}
                    value={item.kind === 'AT' ? item.time : item.offset}
                    onChange={(event) =>
                      changeReminders(
                        reminders.map((entry, i) =>
                          i === index
                            ? {
                                ...entry,
                                [item.kind === 'AT' ? 'time' : 'offset']:
                                  event.target.value,
                              }
                            : entry,
                        ),
                      )
                    }
                  />
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`Bỏ nhắc ${index + 1}`}
                    onClick={() =>
                      changeReminders(reminders.filter((_, i) => i !== index))
                    }
                  >
                    <Trash2 />
                  </Button>
                </div>
              ))}
              <Button
                size="sm"
                variant="secondary"
                disabled={reminders.length >= 5}
                onClick={() =>
                  changeReminders([
                    ...reminders,
                    { kind: 'BEFORE_DUE', offset: '30', time: '' },
                  ])
                }
              >
                <Plus />
                Thêm mốc nhắc
              </Button>
              <p className="text-xs text-muted-foreground">
                Tối đa 5 mốc. Tạm hoãn, hoàn thành hoặc hủy sẽ dừng nhắc.
              </p>
            </div>
          </details>
          {errors.root && (
            <p role="alert" className="text-sm text-destructive sm:col-span-2">
              {errors.root.message}
            </p>
          )}
        </form>
      </Dialog>
      <ConfirmDialog
        open={pastInput !== null}
        onOpenChange={(open) => {
          if (!open) setPastInput(null);
        }}
        title="Thời hạn đã qua"
        description="Công việc sẽ được đánh dấu quá hạn. Bạn vẫn muốn lưu thời hạn này?"
        loading={save.isPending}
        confirmLabel="Vẫn lưu"
        onConfirm={() => {
          if (pastInput) void persist({ ...pastInput, allow_past_due: true });
        }}
      />
      <ConfirmDialog
        open={studentChange !== null}
        onOpenChange={(open) => {
          if (!open) setStudentChange(null);
        }}
        title="Đổi học sinh liên kết?"
        description="Liên kết buổi học hiện tại sẽ được bỏ để bạn chọn buổi phù hợp với học sinh mới."
        confirmLabel="Đổi học sinh"
        onConfirm={() => {
          setValue('student_id', studentChange ?? '');
          setValue('lesson_id', '');
          setStudentChange(null);
        }}
      />
    </>
  );
}
