'use client';

import { Button } from '@/components/ui/button';
import {
  formatHcmDateVi,
  toHcmTimeHm,
} from '@/features/schedule/components/lesson-status-badge';
import type { TaskItem } from '../types/tasks.types';
import { TaskCard } from './task-card';
import {
  TASK_CATEGORIES,
  TASK_TRANSITIONS,
  TaskPriorityBadge,
  TaskStatusBadge,
} from './task-meta';

export function TaskList({
  items,
  onOpen,
  onStatus,
}: {
  items: TaskItem[];
  onOpen: (id: string) => void;
  onStatus: (task: TaskItem) => void;
}) {
  return (
    <>
      <div className="space-y-3 md:hidden">
        {items.map((task) => (
          <div key={task.id} className="space-y-2">
            <TaskStatusBadge status={task.status} />
            <TaskCard
              task={task}
              onOpen={() => onOpen(task.id)}
              onStatus={() => onStatus(task)}
            />
          </div>
        ))}
      </div>
      <div className="hidden overflow-x-auto border-2 border-border bg-white shadow-[5px_5px_0_var(--mint)] md:block">
        <table className="w-full min-w-[720px] border-collapse text-left text-[13px]">
          <thead className="border-b-2 border-border bg-primary text-[#2d2540]">
            <tr>
              {[
                'Công việc',
                'Ưu tiên',
                'Thời hạn',
                'Trạng thái',
                'Tiến độ',
                'Thao tác',
              ].map((label) => (
                <th
                  key={label}
                  className="px-3 py-2.5 text-[11px] font-extrabold uppercase tracking-wider whitespace-nowrap"
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((task) => (
              <tr
                key={task.id}
                className="border-b border-border/15 last:border-0 hover:bg-muted/30"
              >
                <td className="max-w-[300px] px-3 py-3">
                  <button
                    type="button"
                    onClick={() => onOpen(task.id)}
                    className="break-words text-left text-sm font-bold hover:underline"
                  >
                    {task.title}
                  </button>
                  <p className="mt-1 text-[10px] text-muted-foreground">
                    {
                      TASK_CATEGORIES.find(
                        (item) => item.value === task.category,
                      )?.label
                    }
                    {task.student_name ? ` · ${task.student_name}` : ''} ·{' '}
                    {task.source === 'MANUAL' ? 'Tự tạo' : 'Hệ thống'}
                  </p>
                </td>
                <td className="px-3 py-3">
                  <TaskPriorityBadge priority={task.priority} />
                </td>
                <td
                  className={`px-3 py-3 ${task.is_overdue ? 'font-bold text-destructive' : ''}`}
                >
                  {task.due_date ? (
                    <>
                      {formatHcmDateVi(task.due_date)}
                      {task.due_kind === 'DATETIME' && task.due_at && (
                        <span className="block">
                          {toHcmTimeHm(task.due_at)}
                        </span>
                      )}
                      {task.is_overdue && (
                        <span className="block">Quá hạn</span>
                      )}
                    </>
                  ) : (
                    'Chưa đặt hạn'
                  )}
                </td>
                <td className="px-3 py-3">
                  <TaskStatusBadge status={task.status} />
                </td>
                <td className="px-3 py-3 tabular-nums">
                  {task.checklist_total
                    ? `${task.checklist_done}/${task.checklist_total}`
                    : '—'}
                </td>
                <td className="px-3 py-3">
                  {TASK_TRANSITIONS[task.status].length > 0 && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => onStatus(task)}
                    >
                      Đổi trạng thái
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
