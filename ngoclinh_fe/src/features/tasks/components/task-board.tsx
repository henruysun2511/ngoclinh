'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useTaskColumnQuery } from '../queries/useTasksQuery';
import type { TaskItem, TaskQuery, TaskStatus } from '../types/tasks.types';
import { TASK_STATUSES, TASK_TRANSITIONS } from './task-meta';
import { TaskCard } from './task-card';

function TaskColumn({
  status,
  filters,
  onOpen,
  onStatus,
  dragged,
  onDrag,
  showHidden,
}: {
  status: TaskStatus;
  filters: TaskQuery;
  onOpen: (id: string) => void;
  onStatus: (task: TaskItem, target?: TaskStatus) => void;
  dragged: TaskItem | null;
  onDrag: (task: TaskItem | null) => void;
  showHidden: boolean;
}) {
  const query = useTaskColumnQuery({ ...filters, status });
  const [over, setOver] = useState(false);
  const allowed = Boolean(
    dragged && TASK_TRANSITIONS[dragged.status].includes(status),
  );
  const total = query.data?.pages[0]?.total ?? 0;
  const items = query.data?.pages.flatMap((page) => page.items) ?? [];
  const columnBg =
    over && allowed
      ? 'bg-mint'
      : status === 'DONE'
        ? 'bg-[#dcfaf3]'
        : status === 'IN_PROGRESS'
          ? 'bg-[#fff4c2]'
          : status === 'PAUSED'
            ? 'bg-[#ffe6ee]'
            : status === 'CANCELLED'
              ? 'bg-[#efecf3]'
              : 'bg-white';

  return (
    <section
      aria-label={`Cột ${TASK_STATUSES.find((item) => item.value === status)?.label}`}
      className={`w-[270px] shrink-0 rounded-sm border-2 border-border p-3 shadow-[4px_4px_0_var(--border)] transition-colors ${over && allowed ? 'outline-2 outline-ring' : ''} ${columnBg}`}
      onDragOver={(event) => {
        if (allowed) {
          event.preventDefault();
          event.dataTransfer.dropEffect = 'move';
          setOver(true);
        }
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null))
          setOver(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setOver(false);
        if (dragged && allowed) onStatus(dragged, status);
        onDrag(null);
      }}
    >
      <div className="mb-3.5 flex items-center justify-between gap-2 border-b-2 border-border pb-2.5">
        <h2 className="text-sm font-extrabold">
          {TASK_STATUSES.find((item) => item.value === status)?.label}
        </h2>
        <span className="grid min-w-6 place-items-center rounded-full border border-border bg-white px-1.5 text-[11px] font-bold">
          {query.isLoading ? '…' : total}
        </span>
      </div>
      <div className="space-y-3">
        {query.isLoading ? (
          <p role="status" className="py-6 text-center text-xs">
            Đang tải công việc…
          </p>
        ) : query.isError ? (
          <div role="alert" className="space-y-2 py-4 text-center text-xs">
            <p>Không tải được cột công việc.</p>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => query.refetch()}
            >
              Thử lại
            </Button>
          </div>
        ) : items.length === 0 ? (
          <p className="border border-border/30 bg-white/80 p-4 text-center text-xs leading-5 text-muted-foreground">
            {allowed
              ? 'Thả công việc vào đây'
              : 'Cột này đang trống.'}
          </p>
        ) : (
          items.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              draggable={TASK_TRANSITIONS[task.status].length > 0}
              onDragStart={(event) => {
                event.dataTransfer.setData('text/plain', task.id);
                event.dataTransfer.effectAllowed = 'move';
                onDrag(task);
              }}
              onDragEnd={() => onDrag(null)}
              onOpen={() => onOpen(task.id)}
              onStatus={() => onStatus(task)}
            />
          ))
        )}
        {query.hasNextPage && (
          <Button
            size="sm"
            variant="secondary"
            className="w-full"
            loading={query.isFetchingNextPage}
            onClick={() => query.fetchNextPage()}
          >
            Tải thêm ({items.length}/{total})
          </Button>
        )}
      </div>
      {showHidden && status === 'CANCELLED' && (
        <p className="mt-3 text-[10px] text-muted-foreground">
          Công việc đã hủy không được mở lại.
        </p>
      )}
    </section>
  );
}

export function TaskBoard({
  filters,
  onOpen,
  onStatus,
}: {
  filters: TaskQuery;
  onOpen: (id: string) => void;
  onStatus: (task: TaskItem, target?: TaskStatus) => void;
}) {
  const [showHidden, setShowHidden] = useState(false);
  const [dragged, setDragged] = useState<TaskItem | null>(null);
  const statuses: TaskStatus[] = filters.status
    ? [filters.status]
    : showHidden
      ? TASK_STATUSES.map((item) => item.value)
      : ['TODO', 'IN_PROGRESS', 'DONE'];
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <p>Kéo thẻ sang cột khác hoặc dùng nút Đổi trạng thái.</p>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={showHidden}
            onChange={(event) => setShowHidden(event.target.checked)}
            className="accent-[var(--pink-strong)]"
          />
          Hiện tạm hoãn / đã hủy
        </label>
      </div>
      <div className="flex items-start gap-3.5 overflow-x-auto pb-2">
        {statuses.map((status) => (
          <TaskColumn
            key={status}
            status={status}
            filters={filters}
            onOpen={onOpen}
            onStatus={onStatus}
            dragged={dragged}
            onDrag={setDragged}
            showHidden={showHidden}
          />
        ))}
      </div>
    </div>
  );
}
