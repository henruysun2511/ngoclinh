'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  CalendarCheck2,
  CheckCheck,
  ClipboardList,
  Columns3,
  ListTodo,
  Plus,
  Search,
  Sparkles,
} from 'lucide-react';
import { PageHeader } from '@/components/common/page-header';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '@/components/common/states';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { SelectDropdown } from '@/components/ui/select';
import {
  useStudentDetailQuery,
  useStudentsQuery,
} from '@/features/students/queries/useStudentsQuery';
import {
  useTasksQuery,
  useTasksSummaryQuery,
  useTaskStatusMutation,
} from '../queries/useTasksQuery';
import type {
  TaskItem,
  TaskQuery,
  TaskStatus,
} from '../types/tasks.types';
import { TaskBoard } from './task-board';
import { TaskCard } from './task-card';
import { TaskDetailDialog } from './task-detail-dialog';
import { TaskFormDialog } from './task-form-dialog';
import { TASK_CATEGORIES, TASK_PRIORITIES, TASK_STATUSES } from './task-meta';
import { TaskStatusDialog } from './task-status-dialog';
import { SCOPES } from '../constant/tasks.constant';
import { TaskList } from './task-list';

function TaskResults({
  filters,
  mode,
  onOpen,
  onStatus,
}: {
  filters: TaskQuery;
  mode: 'cards' | 'list';
  onOpen: (id: string) => void;
  onStatus: (task: TaskItem) => void;
}) {
  const [page, setPage] = useState(1);
  const query = useTasksQuery({ ...filters, page, page_size: 12 });
  if (query.isLoading)
    return <LoadingState label="Đang sắp lại sổ công việc…" />;
  if (query.isError)
    return (
      <ErrorState
        framed={false}
        message="Không thể tải công việc."
        onRetry={() => query.refetch()}
      />
    );
  const data = query.data!;
  if (!data.items.length)
    return (
      <div className="border-2 border-border/25 bg-white px-4 py-5 text-center text-xs font-medium text-muted-foreground">
        Không có công việc phù hợp trong nhóm này.
      </div>
    );
  return (
    <div className="space-y-4">
      {mode === 'cards' ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {data.items.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onOpen={() => onOpen(task.id)}
              onStatus={() => onStatus(task)}
            />
          ))}
        </div>
      ) : (
        <TaskList items={data.items} onOpen={onOpen} onStatus={onStatus} />
      )}
      {data.total > data.page_size && (
        <div className="flex flex-wrap items-center justify-end gap-3">
          <span className="text-xs text-muted-foreground">
            {data.total} việc · Trang {page}/
            {Math.ceil(data.total / data.page_size)}
          </span>
          <Button
            size="sm"
            variant="secondary"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            Trang trước
          </Button>
          <Button
            size="sm"
            variant="secondary"
            disabled={page * data.page_size >= data.total}
            onClick={() => setPage(page + 1)}
          >
            Trang sau
          </Button>
        </div>
      )}
    </div>
  );
}

export function TasksView() {
  const search = useSearchParams();
  const [view, setView] = useState<'today' | 'board' | 'list'>(() =>
    search.get('view') === 'board'
      ? 'board'
      : search.get('view') === 'list'
        ? 'list'
        : 'today',
  );
  const [filters, setFilters] = useState<TaskQuery>(() => ({
    q: search.get('q') || undefined,
    status: TASK_STATUSES.some((item) => item.value === search.get('status'))
      ? (search.get('status') as TaskStatus)
      : undefined,
    priority: TASK_PRIORITIES.some(
      (item) => item.value === search.get('priority'),
    )
      ? (search.get('priority') as TaskQuery['priority'])
      : undefined,
    category: TASK_CATEGORIES.some(
      (item) => item.value === search.get('category'),
    )
      ? (search.get('category') as TaskQuery['category'])
      : undefined,
    student_id: search.get('student_id') || undefined,
    from: search.get('from') || undefined,
    to: search.get('to') || undefined,
    source:
      search.get('source') === 'SYSTEM'
        ? 'SYSTEM'
        : search.get('source') === 'MANUAL'
          ? 'MANUAL'
          : undefined,
    sort: ['priority', 'due_at', 'created_at', 'title'].includes(
      search.get('sort') ?? '',
    )
      ? (search.get('sort') as TaskQuery['sort'])
      : 'priority',
    order: search.get('order') === 'DESC' ? 'DESC' : 'ASC',
  }));
  const [term, setTerm] = useState(filters.q ?? '');
  const [selectedId, setSelectedId] = useState<string | null>(
    search.get('task_id'),
  );
  const [createOpen, setCreateOpen] = useState(false);
  const [statusAction, setStatusAction] = useState<{
    task: TaskItem;
    target?: TaskStatus;
  } | null>(null);
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const students = useStudentsQuery({
    page: 1,
    page_size: 100,
  });
  const selectedStudent = useStudentDetailQuery(filters.student_id ?? '');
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
  const summary = useTasksSummaryQuery(filters);
  const statusMutation = useTaskStatusMutation();
  const invalidRange = Boolean(
    filters.from && filters.to && filters.from > filters.to,
  );

  useEffect(() => {
    const timer = setTimeout(
      () =>
        setFilters((previous) =>
          previous.q === (term.trim() || undefined)
            ? previous
            : { ...previous, q: term.trim() || undefined },
        ),
      300,
    );
    return () => clearTimeout(timer);
  }, [term]);
  useEffect(() => {
    const params = new URLSearchParams();
    params.set('view', view);
    for (const [key, value] of Object.entries(filters))
      if (value !== undefined && value !== '') params.set(key, String(value));
    if (selectedId) params.set('task_id', selectedId);
    window.history.replaceState(null, '', `/tasks?${params.toString()}`);
  }, [filters, view, selectedId]);

  function filter(key: keyof TaskQuery, value: string) {
    setFilters((previous) => ({ ...previous, [key]: value || undefined }));
    if (
      key === 'status' &&
      view === 'today' &&
      (value === 'DONE' || value === 'CANCELLED')
    )
      setView('list');
  }
  function status(task: TaskItem, target?: TaskStatus) {
    if (target) {
      statusMutation.mutate({
        id: task.id,
        status: target,
        row_version: task.row_version,
        confirm_incomplete: target === 'DONE' ? true : undefined,
        reason: target === 'CANCELLED' ? 'Chuyển trạng thái qua Kanban' : undefined,
      });
      return;
    }
    setStatusAction({ task, target });
  }
  const stats = [
    {
      label: 'Cần làm',
      value: summary.data?.todo,
      Icon: ClipboardList,
      iconBg: 'bg-primary',
      cardClass: 'shadow-[6px_6px_0_var(--pink)] -rotate-[0.8deg]',
    },
    {
      label: 'Đang làm',
      value: summary.data?.in_progress,
      Icon: Sparkles,
      iconBg: 'bg-mint',
      cardClass: 'shadow-[6px_6px_0_var(--mint)]',
    },
    {
      label: 'Hoàn thành',
      value: summary.data?.done,
      Icon: CheckCheck,
      iconBg: 'bg-pink',
      cardClass: 'shadow-[6px_6px_0_var(--primary)] rotate-[0.8deg]',
    },
    {
      label: 'Quá hạn',
      value: summary.data?.overdue,
      Icon: AlertCircle,
      iconBg: 'bg-[#ffd5d9]',
      cardClass: 'shadow-[6px_6px_0_var(--pink)]',
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="TỪNG VIỆC NHỎ · MỘT NGÀY THẬT GỌN"
        title="Sổ công việc"
        description="Dành một chỗ cho những điều cần làm, rồi nhẹ nhàng hoàn thành từng việc."
        action={
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="size-4" aria-hidden="true" />
            Thêm việc
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-[18px] sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, Icon, iconBg, cardClass }) => (
          <div
            key={label}
            className={`border-2 border-border bg-white p-4 ${cardClass}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-muted-foreground">
                {label}
              </span>
              <span
                className={`inline-grid h-8 w-8 place-items-center rounded-full border-[1.5px] border-border text-[#2d2540] ${iconBg}`}
              >
                <Icon className="size-4" aria-hidden="true" />
              </span>
            </div>
            <b className="mt-2.5 mb-1 block text-[clamp(22px,2.2vw,32px)] font-extrabold leading-tight tabular-nums">
              {summary.isError ? '—' : (value ?? '…')}
            </b>
          </div>
        ))}
      </div>

      {summary.isError && (
        <p role="alert" className="text-xs text-destructive">
          Không thể tải số liệu.{' '}
          <button
            type="button"
            className="underline"
            onClick={() => summary.refetch()}
          >
            Thử lại
          </button>
        </p>
      )}

      {/* System Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Chế độ xem" className="flex flex-wrap">
          {[
            { value: 'today', label: 'Hôm nay', Icon: CalendarCheck2 },
            { value: 'board', label: 'Kanban', Icon: Columns3 },
            { value: 'list', label: 'Danh sách', Icon: ListTodo },
          ].map(({ value, label, Icon }) => {
            const active = view === value;
            return (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setView(value as typeof view)}
                className={`-mr-[2px] inline-flex cursor-pointer items-center gap-1.5 border-2 border-border px-4 py-2 text-xs font-bold transition-colors ${
                  active
                    ? 'z-[1] bg-primary text-[#2d2540] shadow-[3px_3px_0_var(--border)]'
                    : 'bg-white text-foreground hover:bg-cream'
                }`}
              >
                <Icon className="size-3.5" aria-hidden="true" />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            aria-label="Tìm công việc"
            placeholder="Tìm trong tên, mô tả…"
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            className="h-9 bg-white pl-8 text-xs"
          />
        </div>
        <div className="w-[155px]">
          <SelectDropdown
            value={filters.status ?? ''}
            options={[
              { value: '', label: 'Mọi trạng thái' },
              ...TASK_STATUSES,
            ]}
            onChange={(value) => filter('status', value)}
          />
        </div>
        <div className="w-[145px]">
          <SelectDropdown
            value={filters.priority ?? ''}
            options={[
              { value: '', label: 'Mọi ưu tiên' },
              ...TASK_PRIORITIES,
            ]}
            onChange={(value) => filter('priority', value)}
          />
        </div>
        <div className="w-[175px]">
          <SelectDropdown
            value={filters.student_id ?? ''}
            options={[
              { value: '', label: 'Mọi học sinh' },
              ...studentOptions,
            ]}
            onChange={(value) => filter('student_id', value)}
          />
        </div>
        <Button
          type="button"
          size="sm"
          variant={showMoreFilters ? 'primary' : 'secondary'}
          onClick={() => setShowMoreFilters((v) => !v)}
        >
          Bộ lọc khác
        </Button>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={() => {
            setTerm('');
            setFilters({ sort: 'priority', order: 'ASC' });
          }}
        >
          Đặt lại
        </Button>
      </div>

      {showMoreFilters && (
        <Card className="p-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-1">
              <label className="text-xs font-bold">Danh mục</label>
              <SelectDropdown
                value={filters.category ?? ''}
                options={[
                  { value: '', label: 'Mọi danh mục' },
                  ...TASK_CATEGORIES,
                ]}
                onChange={(value) => filter('category', value)}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold">Nguồn công việc</label>
              <SelectDropdown
                value={filters.source ?? ''}
                options={[
                  { value: '', label: 'Mọi nguồn' },
                  { value: 'MANUAL', label: 'Tự tạo' },
                  { value: 'SYSTEM', label: 'Hệ thống' },
                ]}
                onChange={(value) => filter('source', value)}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold">Sắp xếp theo</label>
              <SelectDropdown
                value={filters.sort ?? 'priority'}
                options={[
                  { value: 'priority', label: 'Sắp theo ưu tiên' },
                  { value: 'due_at', label: 'Sắp theo hạn' },
                  { value: 'created_at', label: 'Sắp theo ngày tạo' },
                  { value: 'title', label: 'Sắp theo tên' },
                ]}
                onChange={(value) => filter('sort', value)}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold">Hạn từ ngày</label>
              <Input
                type="date"
                aria-label="Hạn từ ngày"
                value={filters.from ?? ''}
                onChange={(event) => filter('from', event.target.value)}
                className="h-9 bg-white text-xs"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold">Đến ngày</label>
              <Input
                type="date"
                aria-label="Hạn đến ngày"
                value={filters.to ?? ''}
                onChange={(event) => filter('to', event.target.value)}
                className="h-9 bg-white text-xs"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold">Thứ tự</label>
              <SelectDropdown
                value={filters.order ?? 'ASC'}
                options={[
                  { value: 'ASC', label: 'Thứ tự tăng dần' },
                  { value: 'DESC', label: 'Thứ tự giảm dần' },
                ]}
                onChange={(value) => filter('order', value)}
              />
            </div>
          </div>
        </Card>
      )}
      {invalidRange ? (
        <p
          role="alert"
          className="border-2 border-destructive bg-card p-4 text-sm text-destructive"
        >
          Khoảng ngày không hợp lệ. Ngày bắt đầu phải trước hoặc bằng ngày kết
          thúc.
        </p>
      ) : summary.data?.total === 0 ? (
        <EmptyState
          title="Ở đây không có việc gì ngoài sự bình yên."
          description="Thêm một việc mới hoặc đặt lại bộ lọc để tìm những việc khác."
          action={
            <Button onClick={() => setCreateOpen(true)}>
              <Plus />
              Thêm công việc
            </Button>
          }
        />
      ) : view === 'board' ? (
        <TaskBoard filters={filters} onOpen={setSelectedId} onStatus={status} />
      ) : view === 'today' ? (
        <div className="space-y-6">
          {summary.data &&
            summary.data.todo +
              summary.data.in_progress +
              summary.data.paused ===
              0 && (
              <p className="border-2 border-border bg-mint/25 p-4 font-hand text-xl">
                Ủa? Hết việc rồi á? Đi uống trà sữa thôi!
              </p>
            )}
          {SCOPES.map((scope) => (
            <section key={scope.value} className="space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-lg font-extrabold">{scope.label}</h2>
                <p className="text-xs text-muted-foreground">{scope.note}</p>
              </div>
              <TaskResults
                key={JSON.stringify({ filters, scope: scope.value })}
                filters={{ ...filters, scope: scope.value }}
                mode="cards"
                onOpen={setSelectedId}
                onStatus={status}
              />
            </section>
          ))}
        </div>
      ) : (
        <TaskResults
          key={JSON.stringify(filters)}
          filters={filters}
          mode="list"
          onOpen={setSelectedId}
          onStatus={status}
        />
      )}
      {createOpen && (
        <TaskFormDialog
          onClose={() => setCreateOpen(false)}
          onSaved={setSelectedId}
        />
      )}
      {selectedId && (
        <TaskDetailDialog
          key={selectedId}
          taskId={selectedId}
          onClose={() => setSelectedId(null)}
        />
      )}
      {statusAction && (
        <TaskStatusDialog
          key={`${statusAction.task.id}:${statusAction.target ?? ''}`}
          task={statusAction.task}
          target={statusAction.target}
          onClose={() => setStatusAction(null)}
        />
      )}
    </div>
  );
}
