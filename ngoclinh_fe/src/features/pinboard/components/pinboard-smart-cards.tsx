'use client';

import Link from 'next/link';
import {
  ArrowUpRight,
  CalendarDays,
  Clock,
  ListTodo,
  Pin,
  UserRound,
  Wallet,
} from 'lucide-react';
import { repeatRules, type BoardItem } from '../lib/board';
import {
  SESSION_STATUS_LABELS,
  TASK_STATUS_LABELS,
} from '../constant/pinboard.constant';
import { formatRemindDisplay, parseEventDate } from '../utils/pinboard.utils';
import type { PinboardContext } from '../services/pinboard.service';

export function EventCardContent({ entry }: { entry: BoardItem }) {
  const ev = parseEventDate(entry.event_date);
  return (
    <>
      <div className="event-header">{ev.month}</div>
      <div className="event-body">
        <div className="event-day">{ev.day}</div>
        <div className="event-weekday">{ev.weekday}</div>
        <div className="event-divider" />
        <div className="event-note">{entry.text || 'Thêm mô tả sự kiện'}</div>
      </div>
    </>
  );
}

export function GoalCardContent({
  entry,
  onAdjust,
}: {
  entry: BoardItem;
  onAdjust: (id: string, delta: number) => void;
}) {
  const cur = entry.goal_current ?? 0;
  const target = Math.max(1, entry.goal_target ?? 1);
  const pct = Math.min(100, Math.round((cur / target) * 100));
  return (
    <>
      <div className="goal-title">✦ {entry.title || 'MỤC TIÊU'}</div>
      <div className="goal-metric-row">
        <div className="goal-metric">
          {cur} / {target} {entry.goal_unit || 'buổi'}
        </div>
        <div
          className="goal-step-btns"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="goal-step-btn"
            aria-label="Giảm 1"
            onClick={() => onAdjust(entry.id, -1)}
          >
            -
          </button>
          <button
            type="button"
            className="goal-step-btn"
            aria-label="Tăng 1"
            onClick={() => onAdjust(entry.id, 1)}
          >
            +
          </button>
        </div>
      </div>
      <div className="goal-track">
        <div className="goal-fill" style={{ width: `${pct}%` }} />
      </div>
      <div className="goal-percent">Đã hoàn thành {pct}%</div>
    </>
  );
}

export function SmartCardContent({
  entry,
  context,
}: {
  entry: BoardItem;
  context?: PinboardContext;
}) {
  if (entry.type === 'reminder') {
    const repeatLabel =
      entry.repeat_rule && entry.repeat_rule !== 'none'
        ? repeatRules[entry.repeat_rule]
        : null;
    return (
      <>
        <div className="smart-head">
          <span className="inline-flex items-center gap-1">
            <Pin className="size-3.5 shrink-0" aria-hidden="true" />
            {entry.title || 'Nhắc việc'}
          </span>
          {repeatLabel && <span className="smart-pill">{repeatLabel}</span>}
        </div>
        <div className="note-text">
          {entry.text || 'Nhập nội dung cần nhắc nhở…'}
        </div>
        <div className="smart-pill">
          <Clock className="size-3 shrink-0" aria-hidden="true" />
          {formatRemindDisplay(entry.remind_at)}
        </div>
      </>
    );
  }

  if (entry.type === 'student_note') {
    const student = context?.students.find((s) => s.id === entry.student_id);
    return (
      <>
        <div className="smart-head">
          <span className="inline-flex items-center gap-1">
            <UserRound className="size-3.5 shrink-0" aria-hidden="true" />
            Ghi chú học sinh
          </span>
        </div>
        <div className="note-text">
          {entry.text || 'Ghi chú nhanh về tình hình học tập…'}
        </div>
        <Link
          href={student ? `/students/${student.id}` : '/students'}
          className="smart-pill hover:bg-primary/40"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <span>{student ? student.full_name : 'Chọn học sinh'}</span>
          <ArrowUpRight className="size-3 shrink-0" aria-hidden="true" />
        </Link>
      </>
    );
  }

  if (entry.type === 'session_pin') {
    const nowMs = new Date().getTime();
    const upcoming = context?.sessions.find(
      (s) => new Date(s.start_at).getTime() >= nowMs,
    );
    const lesson =
      (entry.lesson_id
        ? context?.sessions.find((s) => s.id === entry.lesson_id)
        : undefined) ??
      upcoming ??
      context?.sessions[0];
    const start = lesson ? new Date(lesson.start_at) : null;
    return (
      <>
        <div className="smart-head">
          <span className="inline-flex items-center gap-1">
            <CalendarDays className="size-3.5 shrink-0" aria-hidden="true" />
            Lịch học tiếp theo
          </span>
          {lesson && (
            <span className="smart-pill">
              {SESSION_STATUS_LABELS[lesson.status] ?? lesson.status}
            </span>
          )}
        </div>
        {lesson && start ? (
          <>
            <div className="smart-big">
              {start.toLocaleTimeString('vi-VN', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </div>
            <div className="text-xs font-bold text-foreground">
              {lesson.student_name} ·{' '}
              {start.toLocaleDateString('vi-VN', {
                day: '2-digit',
                month: '2-digit',
              })}
            </div>
          </>
        ) : (
          <div className="note-text">Chưa có buổi học sắp tới</div>
        )}
        <Link
          href="/sessions"
          className="smart-link"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <span>Tự cập nhật từ lịch dạy</span>
          <ArrowUpRight className="size-3 shrink-0" aria-hidden="true" />
        </Link>
      </>
    );
  }

  if (entry.type === 'debt_pin') {
    const selectedDebt = entry.student_id
      ? context?.debts.find((d) => d.student_id === entry.student_id)
      : context?.debts[0];
    const selectedStudent = entry.student_id
      ? context?.students.find((s) => s.id === entry.student_id)
      : undefined;
    const amount = selectedDebt?.remaining_amount ?? 0;
    const label = selectedDebt
      ? `Học sinh ${selectedDebt.student_name} còn nợ`
      : selectedStudent
        ? `${selectedStudent.full_name} đã hoàn thành học phí`
        : 'Không có công nợ tồn đọng';
    return (
      <>
        <div className="smart-head">
          <span className="inline-flex items-center gap-1">
            <Wallet className="size-3.5 shrink-0" aria-hidden="true" />
            Học phí cần xử lý
          </span>
        </div>
        <div className="smart-big">
          {new Intl.NumberFormat('vi-VN').format(amount)}đ
        </div>
        <div className="text-xs font-semibold text-muted-foreground">
          {label}
        </div>
        <Link
          href="/payments"
          className="smart-link"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <span>Liên kết trang Công nợ</span>
          <ArrowUpRight className="size-3 shrink-0" aria-hidden="true" />
        </Link>
      </>
    );
  }

  const task =
    (entry.task_id
      ? context?.tasks.find((t) => t.id === entry.task_id)
      : undefined) ??
    context?.tasks.find((t) => t.status !== 'DONE') ??
    context?.tasks[0];
  return (
    <>
      <div className="smart-head">
        <span className="inline-flex items-center gap-1">
          <ListTodo className="size-3.5 shrink-0" aria-hidden="true" />
          Công việc cần làm
        </span>
        {task && (
          <span className="smart-pill">
            {TASK_STATUS_LABELS[task.status] ?? task.status}
          </span>
        )}
      </div>
      <div className="note-text font-bold">
        {task ? task.title : 'Chưa có công việc nào'}
      </div>
      {task?.student_name && (
        <div className="text-xs text-muted-foreground">
          Học sinh: {task.student_name}
        </div>
      )}
      <Link
        href="/tasks"
        className="smart-link"
        onPointerDown={(e) => e.stopPropagation()}
      >
        <span>Mở Sổ công việc</span>
        <ArrowUpRight className="size-3 shrink-0" aria-hidden="true" />
      </Link>
    </>
  );
}
