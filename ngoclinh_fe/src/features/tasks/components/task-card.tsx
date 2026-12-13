'use client';

import {
  CalendarClock,
  CheckCheck,
  GripVertical,
  UserRound,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  formatHcmDateVi,
  toHcmTimeHm,
} from '@/features/schedule/components/lesson-status-badge';
import type { TaskItem } from '../types/tasks.types';
import {
  TASK_CATEGORIES,
  TASK_TRANSITIONS,
  TaskPriorityBadge,
} from './task-meta';

export function TaskCard({
  task,
  onOpen,
  onStatus,
  draggable = false,
  onDragStart,
  onDragEnd,
}: {
  task: TaskItem;
  onOpen: () => void;
  onStatus: () => void;
  draggable?: boolean;
  onDragStart?: (event: React.DragEvent) => void;
  onDragEnd?: () => void;
}) {
  return (
    <article
      draggable={draggable}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      className={`relative min-w-0 border-2 border-border bg-white p-3.5 shadow-[4px_4px_0_var(--mint)] transition-shadow hover:shadow-[5px_5px_0_var(--pink)] ${draggable ? 'cursor-grab active:cursor-grabbing' : ''}`}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-[10px] font-bold text-muted-foreground">
          {TASK_CATEGORIES.find((item) => item.value === task.category)?.label}
        </span>
        <div className="flex items-center gap-1">
          <TaskPriorityBadge priority={task.priority} />
          {draggable && (
            <GripVertical
              className="size-3.5 text-muted-foreground"
              aria-hidden="true"
            />
          )}
        </div>
      </div>
      <button
        type="button"
        onClick={onOpen}
        className={`block w-full break-words text-left text-sm font-extrabold leading-6 hover:underline focus-visible:outline-2 focus-visible:outline-ring ${task.status === 'DONE' ? 'text-muted-foreground line-through' : ''}`}
      >
        {task.title}
      </button>
      {task.description && (
        <p className="mt-1 line-clamp-2 break-words text-xs leading-5 text-muted-foreground">
          {task.description}
        </p>
      )}
      <div className="mt-3 space-y-1.5 text-[11px]">
        <p
          className={`flex flex-wrap items-center gap-1.5 ${task.is_overdue ? 'font-bold text-destructive' : 'text-muted-foreground'}`}
        >
          <CalendarClock className="size-3.5 shrink-0" />
          {task.due_date
            ? `${formatHcmDateVi(task.due_date)}${task.due_kind === 'DATETIME' && task.due_at ? ` · ${toHcmTimeHm(task.due_at)}` : ''}`
            : 'Chưa đặt hạn'}
          {task.is_overdue && <span>· Quá hạn</span>}
        </p>
        {task.student_name && (
          <p className="flex items-center gap-1.5 text-muted-foreground">
            <UserRound className="size-3.5 shrink-0" />
            <span className="truncate">{task.student_name}</span>
          </p>
        )}
      </div>
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-border/15 pt-2.5">
        <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
          <CheckCheck className="size-3.5" />
          {task.checklist_total
            ? `${task.checklist_done}/${task.checklist_total} mục`
            : 'Không có checklist'}
        </span>
        {TASK_TRANSITIONS[task.status].length > 0 && (
          <Button
            size="sm"
            variant="primary"
            onClick={onStatus}
            aria-label={`Đổi trạng thái: ${task.title}`}
          >
            Đổi trạng thái
          </Button>
        )}
      </div>
    </article>
  );
}
