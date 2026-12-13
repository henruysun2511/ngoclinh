'use client';
/* eslint-disable @next/next/no-img-element -- Photos use storage URLs and imported compressed data URLs. */
import Link from 'next/link';
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from 'react';
import {
  ArrowUpRight,
  Bell,
  BellRing,
  CalendarCheck2,
  CalendarDays,
  Check,
  Circle,
  Clock,
  Download,
  Eraser,
  Highlighter,
  ImagePlus,
  ListTodo,
  Maximize,
  MousePointer,
  Pencil,
  Pin,
  Plus,
  Quote,
  Redo2,
  Save,
  SlidersHorizontal,
  Sparkles,
  Spline,
  Square,
  Target,
  Trash2,
  Undo2,
  Upload,
  UserRound,
  Wallet,
} from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/page-header';
import { StateArt } from '@/components/common/state-art';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { SelectDropdown } from '@/components/ui/select';
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '@/components/common/states';
import { extractErrorMessage } from '@/lib/api-error';
import {
  usePinboardQuery,
  usePinboardBoardsQuery,
  usePinboardContextQuery,
  usePinboardAutosave,
  useCreateBoardMutation,
  useRenameBoardMutation,
  useDeleteBoardMutation,
} from '../queries/usePinboard';
import {
  pinboardService,
  type BoardSnapshot,
  type BoardSummary,
  type PinboardContext,
} from '../services/pinboard.service';
import { useProfile } from '@/features/users/queries/useProfileQuery';
import {
  backgrounds,
  BOARD_MAX_H,
  BOARD_MAX_W,
  BOARD_MIN_H,
  BOARD_MIN_W,
  clamp,
  loadPhoto,
  makeItem,
  parseBoard,
  repeatRules,
  stateArts,
  strokeColors,
  type Board,
  type BoardItem,
  type BoardStroke,
  type StateArtId,
} from '../lib/board';
import {
  HABIT_DAYS,
  SESSION_STATUS_LABELS,
  TASK_STATUS_LABELS,
} from '../constant/pinboard.constant';
import { formatRemindDisplay, parseEventDate } from '../utils/pinboard.utils';
import { PinboardBoardsList } from './pinboard-boards-list';
import { Decoration, PinboardEditor } from './pinboard-editor';
import './pinboard.css';

function EventCardContent({ entry }: { entry: BoardItem }) {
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

function GoalCardContent({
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

function getStringYAt(str: BoardItem, cx: number): number {
  const sag =
    str.string_curve === 'straight'
      ? 0
      : Math.min(44, Math.max(16, str.h - 26));
  const t = clamp((cx - str.x) / Math.max(1, str.w), 0, 1);
  return str.y + 18 + 2 * t * (1 - t) * sag;
}

function pointOnCurve(
  t: number,
  startX: number,
  endX: number,
  w: number,
  baseY: number,
  ctrlY: number,
) {
  const x =
    (1 - t) * (1 - t) * startX + 2 * (1 - t) * t * (w / 2) + t * t * endX;
  const y =
    (1 - t) * (1 - t) * baseY + 2 * (1 - t) * t * ctrlY + t * t * baseY;
  const dx = 2 * (1 - t) * (w / 2 - startX) + 2 * t * (endX - w / 2);
  const dy = 2 * (1 - t) * (ctrlY - baseY) + 2 * t * (baseY - ctrlY);
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  return { x, y, angle };
}

function StringCardContent({ entry }: { entry: BoardItem }) {
  const w = Math.max(145, entry.w);
  const h = Math.max(36, entry.h);
  const sag =
    entry.string_curve === 'straight'
      ? 0
      : Math.min(44, Math.max(16, h - 26));
  const startX = 16;
  const endX = w - 16;
  const baseY = 18;
  const ctrlY = baseY + sag * 2;
  const d =
    sag === 0
      ? `M ${startX} ${baseY} L ${endX} ${baseY}`
      : `M ${startX} ${baseY} Q ${w / 2} ${ctrlY} ${endX} ${baseY}`;
  const shadowD =
    sag === 0
      ? `M ${startX} ${baseY + 5} L ${endX} ${baseY + 5}`
      : `M ${startX} ${baseY + 5} Q ${w / 2} ${ctrlY + 5} ${endX} ${baseY + 5}`;
  const style = entry.string_style ?? 'rope';
  const ribbonColor = entry.attColor || '#e88ec6';
  const itemCount = Math.max(6, Math.min(14, Math.floor(w / 46)));
  const flagPalette = ['#f6c964', '#e88ec6', '#69dfe1', '#d6eee0'];

  const renderEndAnchor = (cx: number) => {
    if (style === 'ribbon') {
      return (
        <g transform={`translate(${cx}, ${baseY})`}>
          <path
            d="M0 0 C-10 -8 -14 2 -4 4 C-12 8 -6 14 0 5 C6 14 12 8 4 4 C14 2 10 -8 0 0 Z"
            fill={ribbonColor}
            stroke="#2d2540"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <circle
            cx="0"
            cy="1"
            r="3"
            fill={ribbonColor}
            stroke="#2d2540"
            strokeWidth="1.4"
          />
        </g>
      );
    }
    return (
      <g transform={`translate(${cx}, ${baseY})`}>
        <circle cx="1.5" cy="2" r="6" fill="#2d254025" />
        <circle
          cx="0"
          cy="0"
          r="6"
          fill="#d9a46b"
          stroke="#2d2540"
          strokeWidth="1.5"
        />
        <circle cx="-1.5" cy="-1.5" r="2" fill="#fff5e0" opacity="0.7" />
      </g>
    );
  };

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className="h-full w-full overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`led-glow-${entry.id}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff7a8" stopOpacity="0.95" />
          <stop offset="55%" stopColor="#f6c964" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#f6c964" stopOpacity="0" />
        </radialGradient>
      </defs>

      <path
        d={shadowD}
        fill="none"
        stroke="#2d25401c"
        strokeWidth="4"
        strokeLinecap="round"
      />

      {style === 'rope' && (
        <>
          <path
            d={d}
            fill="none"
            stroke="#3f2f42"
            strokeWidth="7.5"
            strokeLinecap="round"
          />
          <path
            d={d}
            fill="none"
            stroke="#b8844c"
            strokeWidth="5.2"
            strokeLinecap="round"
          />
          <path
            d={d}
            fill="none"
            stroke="#e8c796"
            strokeWidth="2.8"
            strokeDasharray="5 5"
            strokeLinecap="round"
          />
          <path
            d={d}
            fill="none"
            stroke="#8a5d2e"
            strokeWidth="1.4"
            strokeDasharray="2 8"
            strokeLinecap="round"
          />
        </>
      )}

      {style === 'ribbon' && (
        <>
          <path
            d={d}
            fill="none"
            stroke="#2d2540"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d={d}
            fill="none"
            stroke={ribbonColor}
            strokeWidth="7.2"
            strokeLinecap="round"
          />
          <path
            d={d}
            fill="none"
            stroke="#ffffff99"
            strokeWidth="1.6"
            strokeDasharray="10 6"
            strokeLinecap="round"
          />
        </>
      )}

      {style === 'led' && (
        <>
          <path
            d={d}
            fill="none"
            stroke="#2d2540"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          {Array.from({ length: itemCount }, (_, idx) => {
            const t = (idx + 0.5) / itemCount;
            const { x: bx, y: by } = pointOnCurve(
              t,
              startX,
              endX,
              w,
              baseY,
              ctrlY,
            );
            return (
              <g key={idx}>
                <circle
                  cx={bx}
                  cy={by + 11}
                  r="13"
                  fill={`url(#led-glow-${entry.id})`}
                />
                <rect
                  x={bx - 2.5}
                  y={by + 1}
                  width="5"
                  height="4.5"
                  rx="1"
                  fill="#5d566e"
                  stroke="#2d2540"
                  strokeWidth="1"
                />
                <ellipse
                  cx={bx}
                  cy={by + 10}
                  rx="4.2"
                  ry="5.2"
                  fill="#fff9c4"
                  stroke="#2d2540"
                  strokeWidth="1.2"
                />
                <circle cx={bx - 1.2} cy={by + 8.5} r="1.2" fill="#ffffff" />
              </g>
            );
          })}
        </>
      )}

      {style === 'bunting' && (
        <>
          <path
            d={d}
            fill="none"
            stroke="#2d2540"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {Array.from({ length: itemCount }, (_, idx) => {
            const t = (idx + 0.5) / itemCount;
            const { x: fx, y: fy, angle } = pointOnCurve(
              t,
              startX,
              endX,
              w,
              baseY,
              ctrlY,
            );
            const flagColor = flagPalette[idx % flagPalette.length];
            return (
              <g
                key={idx}
                transform={`translate(${fx}, ${fy}) rotate(${angle})`}
              >
                <polygon
                  points="-10,1 10,1 0,20"
                  fill={flagColor}
                  stroke="#2d2540"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
              </g>
            );
          })}
        </>
      )}

      {style === 'vine' && (
        <>
          <path
            d={d}
            fill="none"
            stroke="#3f6e58"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {Array.from({ length: itemCount }, (_, idx) => {
            const t = (idx + 0.5) / itemCount;
            const { x: lx, y: ly, angle } = pointOnCurve(
              t,
              startX,
              endX,
              w,
              baseY,
              ctrlY,
            );
            const flip = idx % 2 === 0 ? 1 : -1;
            const leafFill = idx % 2 === 0 ? '#76bdab' : '#9ad8c6';
            return (
              <g
                key={idx}
                transform={`translate(${lx}, ${ly}) rotate(${angle + flip * 32})`}
              >
                <path
                  d={`M0 0 C6 ${flip * 2} 11 ${flip * 10} 0 ${flip * 15} C-7 ${flip * 10} -5 ${flip * 3} 0 0 Z`}
                  fill={leafFill}
                  stroke="#2d2540"
                  strokeWidth="1.2"
                />
              </g>
            );
          })}
        </>
      )}

      {style === 'hearts' && (
        <>
          <path
            d={d}
            fill="none"
            stroke="#c9468f"
            strokeWidth="2.4"
            strokeDasharray="4 3"
            strokeLinecap="round"
          />
          {Array.from({ length: itemCount }, (_, idx) => {
            const t = (idx + 0.5) / itemCount;
            const { x: hx, y: hy } = pointOnCurve(
              t,
              startX,
              endX,
              w,
              baseY,
              ctrlY,
            );
            const heartFill = idx % 2 === 0 ? '#e88ec6' : '#fbd3e8';
            return (
              <g key={idx} transform={`translate(${hx}, ${hy + 1})`}>
                <line
                  x1="0"
                  y1="-1"
                  x2="0"
                  y2="4"
                  stroke="#2d2540"
                  strokeWidth="1.2"
                />
                <path
                  d="M0 15 C-7 10 -8 4 -4 3 C-2 2.5 0 4 0 5.5 C0 4 2 2.5 4 3 C8 4 7 10 0 15 Z"
                  fill={heartFill}
                  stroke="#2d2540"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
              </g>
            );
          })}
        </>
      )}

      {renderEndAnchor(startX)}
      {renderEndAnchor(endX)}
    </svg>
  );
}

type DrawTool =
  | 'select'
  | 'pen'
  | 'highlighter'
  | 'arrow'
  | 'rect'
  | 'circle'
  | 'eraser';

function pointsToSvgPath(pts: { x: number; y: number }[]): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y} L ${pts[0].x + 0.1} ${pts[0].y}`;
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i += 1) {
    d += ` L ${pts[i].x} ${pts[i].y}`;
  }
  return d;
}

function hitTestStroke(
  stroke: BoardStroke,
  pt: { x: number; y: number },
): boolean {
  const threshold = Math.max(14, stroke.width / 2 + 8);
  const pts = stroke.points;
  if (pts.length === 0) return false;
  if (stroke.tool === 'rect' || stroke.tool === 'circle') {
    const p0 = pts[0];
    const p1 = pts[pts.length - 1];
    const minX = Math.min(p0.x, p1.x);
    const maxX = Math.max(p0.x, p1.x);
    const minY = Math.min(p0.y, p1.y);
    const maxY = Math.max(p0.y, p1.y);
    return (
      pt.x >= minX - threshold &&
      pt.x <= maxX + threshold &&
      pt.y >= minY - threshold &&
      pt.y <= maxY + threshold
    );
  }
  if (stroke.tool === 'arrow') {
    const p0 = pts[0];
    const p1 = pts[pts.length - 1];
    const dx = p1.x - p0.x;
    const dy = p1.y - p0.y;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(pt.x - p0.x, pt.y - p0.y) <= threshold;
    const t = clamp(
      ((pt.x - p0.x) * dx + (pt.y - p0.y) * dy) / lenSq,
      0,
      1,
    );
    const projX = p0.x + t * dx;
    const projY = p0.y + t * dy;
    return Math.hypot(pt.x - projX, pt.y - projY) <= threshold;
  }
  return pts.some((p) => Math.hypot(p.x - pt.x, p.y - pt.y) <= threshold);
}

function renderStrokeElement(stroke: BoardStroke) {
  const pts = stroke.points;
  if (pts.length === 0) return null;
  const p0 = pts[0];
  const p1 = pts[pts.length - 1];

  if (stroke.tool === 'pen' || stroke.tool === 'highlighter') {
    const isHi = stroke.tool === 'highlighter';
    return (
      <path
        key={stroke.id}
        d={pointsToSvgPath(pts)}
        fill="none"
        stroke={stroke.color}
        strokeWidth={stroke.width}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={isHi ? 0.42 : 1}
        style={isHi ? { mixBlendMode: 'multiply' } : undefined}
      />
    );
  }

  if (stroke.tool === 'arrow') {
    const angle = Math.atan2(p1.y - p0.y, p1.x - p0.x);
    const headLen = Math.max(12, stroke.width * 3.2);
    const ax1 = p1.x - headLen * Math.cos(angle - Math.PI / 6);
    const ay1 = p1.y - headLen * Math.sin(angle - Math.PI / 6);
    const ax2 = p1.x - headLen * Math.cos(angle + Math.PI / 6);
    const ay2 = p1.y - headLen * Math.sin(angle + Math.PI / 6);
    return (
      <g
        key={stroke.id}
        stroke={stroke.color}
        strokeWidth={stroke.width}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        <line x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} />
        <path d={`M ${ax1} ${ay1} L ${p1.x} ${p1.y} L ${ax2} ${ay2}`} />
      </g>
    );
  }

  if (stroke.tool === 'rect') {
    return (
      <rect
        key={stroke.id}
        x={Math.min(p0.x, p1.x)}
        y={Math.min(p0.y, p1.y)}
        width={Math.max(2, Math.abs(p1.x - p0.x))}
        height={Math.max(2, Math.abs(p1.y - p0.y))}
        rx="8"
        fill="none"
        stroke={stroke.color}
        strokeWidth={stroke.width}
      />
    );
  }

  return (
    <ellipse
      key={stroke.id}
      cx={(p0.x + p1.x) / 2}
      cy={(p0.y + p1.y) / 2}
      rx={Math.max(2, Math.abs(p1.x - p0.x) / 2)}
      ry={Math.max(2, Math.abs(p1.y - p0.y) / 2)}
      fill="none"
      stroke={stroke.color}
      strokeWidth={stroke.width}
    />
  );
}

function SmartCardContent({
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

export function PinboardView() {
  const { data: user } = useProfile();
  const isTutor = user?.role === 'tutor';
  const [selectedBoardId, setSelectedBoardId] = useState<string | undefined>(
    undefined,
  );
  const query = usePinboardQuery(user?.id, selectedBoardId);
  const boardsQuery = usePinboardBoardsQuery(Boolean(user?.id));
  const contextQuery = usePinboardContextQuery(isTutor);
  const createBoardMutation = useCreateBoardMutation();
  const renameBoardMutation = useRenameBoardMutation();
  const deleteBoardMutation = useDeleteBoardMutation();
  if (query.isPending) {
    return (
      <div className="space-y-5">
        <PageHeader
          title="Góc ghi chú"
          eyebrow="GÓC NHỎ CỦA RIÊNG BẠN"
          description="Ghim những điều cần nhớ, những tấm ảnh yêu thích và chút cảm hứng mỗi ngày."
        />
        <LoadingState framed label="Đang tải góc ghi chú..." />
      </div>
    );
  }
  if (query.error) {
    return (
      <div className="space-y-5">
        <PageHeader
          title="Góc ghi chú"
          eyebrow="GÓC NHỎ CỦA RIÊNG BẠN"
          description="Ghim những điều cần nhớ, những tấm ảnh yêu thích và chút cảm hứng mỗi ngày."
        />
        <ErrorState
          message={query.error.message}
          onRetry={() => void query.refetch()}
        />
      </div>
    );
  }
  return (
    <Pinboard
      key={`${user?.id}:${query.data.id ?? 'new'}:${query.dataUpdatedAt}`}
      snapshot={query.data}
      context={contextQuery.data}
      isTutor={isTutor}
      boards={boardsQuery.data ?? []}
      creatingBoard={createBoardMutation.isPending}
      deletingBoard={deleteBoardMutation.isPending}
      onSelectBoard={(id) => {
        setSelectedBoardId(id);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
      onCreateBoard={async (title) => {
        const created = await createBoardMutation.mutateAsync(title);
        if (created.id) {
          setSelectedBoardId(created.id);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }}
      onRenameBoard={async (id, title) => {
        await renameBoardMutation.mutateAsync({ id, title });
      }}
      onDeleteBoard={async (id) => {
        await deleteBoardMutation.mutateAsync(id);
        if (id === (selectedBoardId ?? query.data?.id)) {
          setSelectedBoardId(undefined);
        }
      }}
    />
  );
}
function Pinboard({
  snapshot,
  context,
  isTutor,
  boards,
  creatingBoard,
  deletingBoard,
  onSelectBoard,
  onCreateBoard,
  onRenameBoard,
  onDeleteBoard,
}: {
  snapshot: BoardSnapshot;
  context?: PinboardContext;
  isTutor: boolean;
  boards: BoardSummary[];
  creatingBoard: boolean;
  deletingBoard: boolean;
  onSelectBoard: (id: string) => void;
  onCreateBoard: (title?: string) => Promise<void>;
  onRenameBoard: (id: string, title: string) => Promise<void>;
  onDeleteBoard: (id: string) => Promise<void>;
}) {
  const { board, boardRef, update, save, saveStatus, saveError, hasConflict } =
    usePinboardAutosave(snapshot);
  const [selected, setSelected] = useState<string | null>(null);
  const [panel, setPanel] = useState(false);
  const [zoom, setZoom] = useState(1);
  const undo = useRef<Board[]>([]),
    redo = useRef<Board[]>([]);
  const [historyAvailability, setHistoryAvailability] = useState({
    undo: false,
    redo: false,
  });
  function refreshHistory() {
    setHistoryAvailability({
      undo: undo.current.length > 0,
      redo: redo.current.length > 0,
    });
  }
  const viewport = useRef<HTMLDivElement>(null),
    photoInput = useRef<HTMLInputElement>(null),
    importInput = useRef<HTMLInputElement>(null);
  const replaceId = useRef<string | null>(null);
  const [restore, setRestore] = useState<Board | null>(null);
  const [uploading, setUploading] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [artMenuOpen, setArtMenuOpen] = useState(false);
  const [smartMenuOpen, setSmartMenuOpen] = useState(false);
  const [drawOpen, setDrawOpen] = useState(false);
  const [drawTool, setDrawTool] = useState<DrawTool>('select');
  const [drawColor, setDrawColor] = useState<string>(strokeColors[0]);
  const [draftStroke, setDraftStroke] = useState<BoardStroke | null>(null);
  const drawingRef = useRef<{
    pointer: number;
    stroke: BoardStroke | null;
    erasing: boolean;
    recordedErase: boolean;
  } | null>(null);
  async function restoreBoard() {
    if (!restore) return;
    setRestoring(true);
    try {
      const items: BoardItem[] = [];
      for (const item of restore.items) {
        if (item.type === 'photo' && item.image.startsWith('data:')) {
          const blob = await (await fetch(item.image)).blob();
          const image = await pinboardService.upload(
            new File([blob], 'polaroid.jpg', { type: blob.type }),
          );
          items.push({ ...item, image: image.url, image_id: image.id });
        } else items.push(item);
      }
      record();
      update({ ...restore, items });
      setSelected(null);
      setRestore(null);
      toast.success('Đã khôi phục bảng.');
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Không thể khôi phục ảnh.'));
    } finally {
      setRestoring(false);
    }
  }
  const drag = useRef<{
    id: string;
    pointer: number;
    startX: number;
    startY: number;
    item: BoardItem;
    children: BoardItem[];
    resize: boolean;
    started: boolean;
  } | null>(null);
  const item = board.items.find((i) => i.id === selected);
  const boardWidth = Math.max(
    BOARD_MIN_W,
    ...board.items.map((i) => Math.ceil(i.x + i.w + 180)),
    ...(board.strokes ?? []).flatMap((s) =>
      s.points.map((p) => Math.ceil(p.x + 180)),
    ),
  );
  const boardHeight = Math.max(
    BOARD_MIN_H,
    ...board.items.map((i) => Math.ceil(i.y + i.h + 180)),
    ...(board.strokes ?? []).flatMap((s) =>
      s.points.map((p) => Math.ceil(p.y + 180)),
    ),
  );
  function record() {
    undo.current = [
      ...undo.current.slice(-24),
      structuredClone(boardRef.current),
    ];
    redo.current = [];
    refreshHistory();
  }
  function patch(p: Partial<BoardItem>) {
    update({
      ...boardRef.current,
      items: boardRef.current.items.map((i) =>
        i.id === selected ? { ...i, ...p } : i,
      ),
    });
  }
  function history(back: boolean) {
    const from = back ? undo : redo,
      to = back ? redo : undo;
    const next = from.current.pop();
    if (!next) return;
    to.current.push(structuredClone(boardRef.current));
    update(next);
    refreshHistory();
  }
  function add(type: BoardItem['type'], attrs: Partial<BoardItem> = {}) {
    if (boardRef.current.items.length >= 150) {
      toast.error('Bảng đã đạt 150 mục.');
      return;
    }
    record();
    const offset = (boardRef.current.items.length % 8) * 28;
    const next = makeItem(type, {
      x: clamp(
        (viewport.current?.scrollLeft ?? 0) / zoom + 42 + offset,
        0,
        BOARD_MAX_W - 300,
      ),
      y: clamp(
        (viewport.current?.scrollTop ?? 0) / zoom + 75 + offset,
        32,
        BOARD_MAX_H - 300,
      ),
      title: type === 'list' ? 'Việc cần làm' : 'Ghi chú mới',
      ...(type === 'list'
        ? {
            color: '#d6eee0',
            attachment: 'pin',
            checks: [{ text: 'Việc đầu tiên', done: false }],
          }
        : {}),
      ...attrs,
    });
    update({ ...boardRef.current, items: [...boardRef.current.items, next] });
    setSelected(next.id);
    setPanel(true);
  }
  function action(a: 'front' | 'back' | 'duplicate' | 'delete') {
    const current = boardRef.current.items.find((i) => i.id === selected);
    if (!current) return;
    if (a === 'duplicate' && boardRef.current.items.length >= 150) {
      toast.error('Bảng đã đạt 150 mục.');
      return;
    }
    record();
    let entries = boardRef.current.items.filter((i) => i.id !== current.id);
    if (a === 'front') entries.push(current);
    if (a === 'back') entries.unshift(current);
    if (a === 'duplicate') {
      const next = {
        ...structuredClone(current),
        id: crypto.randomUUID(),
        x: clamp(current.x + 28, 0, BOARD_MAX_W - current.w),
        y: clamp(current.y + 28, 32, BOARD_MAX_H - current.h),
      };
      entries = [...boardRef.current.items, next];
      setSelected(next.id);
    }
    if (a === 'delete') {
      if (current.type === 'string') {
        entries = entries.map((it) =>
          it.parent_string_id === current.id
            ? { ...it, parent_string_id: null }
            : it,
        );
      }
      setSelected(null);
      toast.success('Đã xóa. Có thể hoàn tác.');
    }
    update({ ...boardRef.current, items: entries });
  }
  useEffect(() => {
    const element = viewport.current;
    if (!element) return;
    setZoom(
      window.matchMedia('(max-width: 600px)').matches
        ? 0.78
        : clamp(element.clientWidth / 1120, 0.25, 1),
    );
  }, []);
  async function photo(
    file: File,
    target: string | null = null,
    point?: { x: number; y: number },
  ) {
    try {
      setUploading(true);
      const compressed = await loadPhoto(file);
      const blob = await (await fetch(compressed)).blob();
      const uploaded = await pinboardService.upload(
        new File([blob], 'polaroid.jpg', { type: 'image/jpeg' }),
      );
      const image = uploaded.url,
        image_id = uploaded.id;
      if (target) {
        if (!boardRef.current.items.some((i) => i.id === target)) return;
        record();
        update({
          ...boardRef.current,
          items: boardRef.current.items.map((i) =>
            i.id === target ? { ...i, image, image_id } : i,
          ),
        });
      } else
        add('photo', {
          image,
          image_id,
          caption: 'Khoảnh khắc của mình',
          attachment: 'bow',
          ...point,
        });
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Không thể tải ảnh.'));
    } finally {
      setUploading(false);
    }
  }
  function pointerDown(e: PointerEvent<HTMLElement>, entry: BoardItem) {
    if (e.button !== 0 || (e.target as HTMLElement).closest('label,input'))
      return;
    setSelected(entry.id);
    e.currentTarget.focus();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      id: entry.id,
      pointer: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      item: { ...entry },
      children:
        entry.type === 'string'
          ? boardRef.current.items
              .filter((it) => it.parent_string_id === entry.id)
              .map((it) => ({ ...it }))
          : [],
      resize: !!(e.target as HTMLElement).closest('.resize'),
      started: false,
    };
    e.preventDefault();
  }
  function pointerMove(e: PointerEvent<HTMLElement>) {
    const d = drag.current;
    if (!d || d.pointer !== e.pointerId) return;
    const dx = (e.clientX - d.startX) / zoom,
      dy = (e.clientY - d.startY) / zoom;
    if (!d.started && Math.hypot(dx, dy) < 3) return;
    if (!d.started) {
      record();
      d.started = true;
    }
    const i = d.item,
      a = (i.rot * Math.PI) / 180;
    const isString = i.type === 'string';
    if (d.resize) {
      const change = {
        w: Math.round(
          clamp(
            i.w + dx * Math.cos(a) + dy * Math.sin(a),
            145,
            Math.min(isString ? 1080 : 600, BOARD_MAX_W - i.x),
          ),
        ),
        h: Math.round(
          clamp(
            i.h - dx * Math.sin(a) + dy * Math.cos(a),
            isString ? 44 : 125,
            Math.min(isString ? 220 : 650, BOARD_MAX_H - i.y),
          ),
        ),
      };
      update({
        ...boardRef.current,
        items: boardRef.current.items.map((it) =>
          it.id === d.id ? { ...it, ...change } : it,
        ),
      });
      return;
    }

    const nextX = Math.round(clamp(i.x + dx, 0, BOARD_MAX_W - i.w));
    const nextY = Math.round(clamp(i.y + dy, 32, BOARD_MAX_H - i.h));
    const appliedDx = nextX - i.x;
    const appliedDy = nextY - i.y;
    const childMap = new Map(d.children.map((c) => [c.id, c]));

    update({
      ...boardRef.current,
      items: boardRef.current.items.map((it) => {
        if (it.id === d.id) return { ...it, x: nextX, y: nextY };
        const origChild = childMap.get(it.id);
        if (origChild) {
          return {
            ...it,
            x: Math.round(clamp(origChild.x + appliedDx, 0, BOARD_MAX_W - it.w)),
            y: Math.round(clamp(origChild.y + appliedDy, 32, BOARD_MAX_H - it.h)),
          };
        }
        return it;
      }),
    });
  }

  function finishPointer() {
    const d = drag.current;
    if (!d) return;
    if (
      d.started &&
      !d.resize &&
      window.matchMedia('(max-width:1000px)').matches
    ) {
      setPanel(true);
    }
    if (d.started && !d.resize && d.item.type !== 'string') {
      const currentItems = boardRef.current.items;
      const moved = currentItems.find((it) => it.id === d.id);
      if (moved) {
        const cx = moved.x + moved.w / 2;
        const strings = currentItems.filter((it) => it.type === 'string');
        let matched: { str: BoardItem; lineY: number } | null = null;
        for (const str of strings) {
          if (cx >= str.x && cx <= str.x + str.w) {
            const lineY = getStringYAt(str, cx);
            if (Math.abs(moved.y - (lineY - 6)) <= 34) {
              matched = { str, lineY };
              break;
            }
          }
        }
        if (matched) {
          const snappedY = Math.round(
            clamp(matched.lineY - 6, 32, BOARD_MAX_H - moved.h),
          );
          const nextAttachment =
            moved.attachment === 'none' || moved.attachment === 'tape'
              ? ('woodclip' as const)
              : moved.attachment;
          update({
            ...boardRef.current,
            items: currentItems.map((it) =>
              it.id === moved.id
                ? {
                    ...it,
                    y: snappedY,
                    parent_string_id: matched.str.id,
                    attachment: nextAttachment,
                  }
                : it,
            ),
          });
        } else if (moved.parent_string_id) {
          update({
            ...boardRef.current,
            items: currentItems.map((it) =>
              it.id === moved.id ? { ...it, parent_string_id: null } : it,
            ),
          });
        }
      }
    }
    if (!d.started && window.matchMedia('(max-width:1000px)').matches) {
      setPanel(true);
    }
    drag.current = null;
  }
  async function exportBoard() {
    setExporting(true);
    try {
      const copy = structuredClone(boardRef.current);
      for (const item of copy.items) {
        if (item.type === 'photo' && item.image) {
          const response = await fetch(item.image, { credentials: 'omit' });
          if (!response.ok)
            throw new Error('Không tải được ảnh để sao lưu. Vui lòng thử lại.');
          item.image = await loadPhoto(
            new File([await response.blob()], 'polaroid.jpg', {
              type: response.headers.get('content-type') || 'image/jpeg',
            }),
          );
          item.image_id = null;
        }
      }
      const url = URL.createObjectURL(
        new Blob([JSON.stringify(copy, null, 2)], { type: 'application/json' }),
      );
      const a = document.createElement('a');
      a.href = url;
      a.download = `so-gia-su-pinboard-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Không thể tạo bản sao.'));
    } finally {
      setExporting(false);
    }
  }
  function adjustGoal(entryId: string, delta: number) {
    record();
    update({
      ...boardRef.current,
      items: boardRef.current.items.map((i) =>
        i.id === entryId
          ? {
              ...i,
              goal_current: Math.max(0, (i.goal_current ?? 0) + delta),
            }
          : i,
      ),
    });
  }

  function toggleHabitDay(entryId: string, dayIdx: number) {
    record();
    update({
      ...boardRef.current,
      items: boardRef.current.items.map((i) => {
        if (i.id !== entryId) return i;
        const nextDays = HABIT_DAYS.map((_, k) =>
          k === dayIdx ? !i.habit_days?.[k] : Boolean(i.habit_days?.[k]),
        );
        return { ...i, habit_days: nextDays };
      }),
    });
  }

  function toBoardPoint(e: PointerEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: clamp(
        Math.round(
          ((e.clientX - rect.left) / Math.max(1, rect.width)) *
            boardWidth *
            10,
        ) / 10,
        0,
        BOARD_MAX_W,
      ),
      y: clamp(
        Math.round(
          ((e.clientY - rect.top) / Math.max(1, rect.height)) *
            boardHeight *
            10,
        ) / 10,
        0,
        BOARD_MAX_H,
      ),
    };
  }

  function eraseAt(pt: { x: number; y: number }) {
    const current = boardRef.current.strokes ?? [];
    const next = current.filter((s) => !hitTestStroke(s, pt));
    if (next.length !== current.length) {
      if (drawingRef.current && !drawingRef.current.recordedErase) {
        record();
        drawingRef.current.recordedErase = true;
      }
      update({ ...boardRef.current, strokes: next });
    }
  }

  function drawPointerDown(e: PointerEvent<SVGSVGElement>) {
    if (drawTool === 'select' || e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = toBoardPoint(e);
    if (drawTool === 'eraser') {
      drawingRef.current = {
        pointer: e.pointerId,
        stroke: null,
        erasing: true,
        recordedErase: false,
      };
      eraseAt(pt);
      return;
    }
    const stroke: BoardStroke = {
      id: crypto.randomUUID(),
      tool: drawTool,
      color: drawColor,
      width: drawTool === 'highlighter' ? 18 : 3.5,
      points: [pt],
    };
    drawingRef.current = {
      pointer: e.pointerId,
      stroke,
      erasing: false,
      recordedErase: false,
    };
    setDraftStroke(stroke);
  }

  function drawPointerMove(e: PointerEvent<SVGSVGElement>) {
    const d = drawingRef.current;
    if (!d || d.pointer !== e.pointerId) return;
    const pt = toBoardPoint(e);
    if (d.erasing) {
      eraseAt(pt);
      return;
    }
    if (!d.stroke) return;
    const pts = d.stroke.points;
    if (d.stroke.tool === 'pen' || d.stroke.tool === 'highlighter') {
      const last = pts[pts.length - 1];
      if (last && Math.hypot(pt.x - last.x, pt.y - last.y) < 3) return;
      if (pts.length >= 500) return;
      const updated = { ...d.stroke, points: [...pts, pt] };
      d.stroke = updated;
      setDraftStroke(updated);
    } else {
      const updated = { ...d.stroke, points: [pts[0], pt] };
      d.stroke = updated;
      setDraftStroke(updated);
    }
  }

  function drawPointerUp(e: PointerEvent<SVGSVGElement>) {
    const d = drawingRef.current;
    if (!d || d.pointer !== e.pointerId) return;
    drawingRef.current = null;
    if (d.stroke) {
      const pts = d.stroke.points;
      const valid =
        pts.length >= 2 &&
        (d.stroke.tool === 'pen' ||
          d.stroke.tool === 'highlighter' ||
          Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) >= 6);
      if (valid) {
        record();
        const existing = boardRef.current.strokes ?? [];
        if (existing.length < 300) {
          update({
            ...boardRef.current,
            strokes: [...existing, d.stroke],
          });
        }
      }
      setDraftStroke(null);
    }
  }

  function clearAllStrokes() {
    if (!(boardRef.current.strokes?.length ?? 0)) return;
    record();
    update({ ...boardRef.current, strokes: [] });
  }

  async function handleManualSave() {
    const ok = await save(true);
    if (ok) {
      toast.success('Đã lưu bản mới nhất của bảng.');
    }
  }

  return (
    <div
      className="pinboard"
      onKeyDown={(e) => {
        if (
          (e.target as HTMLElement).closest(
            'input,textarea,select,[contenteditable=true]',
          )
        )
          return;
        if (
          (e.ctrlKey || e.metaKey) &&
          e.key.toLowerCase() === 's'
        ) {
          e.preventDefault();
          void handleManualSave();
          return;
        }
        if (
          (e.ctrlKey || e.metaKey) &&
          ['z', 'y'].includes(e.key.toLowerCase())
        ) {
          e.preventDefault();
          history(e.key.toLowerCase() === 'z' && !e.shiftKey);
          return;
        }
        if (e.key === 'Delete' && selected) {
          e.preventDefault();
          action('delete');
        }
        if (e.key === 'Escape') {
          setSelected(null);
          setPanel(false);
          setArtMenuOpen(false);
          setSmartMenuOpen(false);
        }
      }}
    >
      <PageHeader
        title="Góc ghi chú"
        eyebrow="GÓC NHỎ CỦA RIÊNG BẠN"
        description="Ghim những điều cần nhớ, những tấm ảnh yêu thích và chút cảm hứng mỗi ngày."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              loading={saveStatus === 'Đang lưu…'}
              onClick={() => void handleManualSave()}
            >
              <Save />
              Lưu bảng
            </Button>
            <Button
              variant="secondary"
              loading={exporting}
              onClick={() => void exportBoard()}
            >
              <Download />
              Sao lưu bảng
            </Button>
          </div>
        }
      />
      {saveError && (
        <div
          role="alert"
          className="mb-3 flex flex-wrap items-center gap-3 text-sm text-destructive"
        >
          <span>{saveError}</span>
          {hasConflict ? (
            <Button
              variant="secondary"
              onClick={() => window.location.reload()}
            >
              Tải bản mới
            </Button>
          ) : (
            <Button variant="secondary" onClick={() => void save()}>
              Thử lưu lại
            </Button>
          )}
        </div>
      )}
      <section className="board-shell" aria-label="Bảng ghi chú">
        <div className="toolbar">
          <button className="btn primary" onClick={() => add('note')}>
            <Plus />
            Giấy note
          </button>
          <button className="btn" onClick={() => add('list')}>
            <Check />
            Checklist
          </button>
          <button className="btn" onClick={() => add('event')}>
            <CalendarDays />
            Sự kiện
          </button>
          <button className="btn" onClick={() => add('goal')}>
            <Target />
            Mục tiêu
          </button>
          <button className="btn" onClick={() => add('quote')}>
            <Quote />
            Cảm hứng
          </button>
          <button className="btn" onClick={() => add('habit')}>
            <CalendarCheck2 />
            Thói quen
          </button>
          <button className="btn" onClick={() => add('string')}>
            <Spline />
            Dây treo
          </button>
          <button
            className="btn"
            onClick={() => {
              replaceId.current = null;
              photoInput.current?.click();
            }}
          >
            <ImagePlus />
            Ảnh Polaroid
          </button>
          <div className="relative">
            <button
              type="button"
              className="btn"
              aria-expanded={artMenuOpen}
              onClick={() => {
                setArtMenuOpen((v) => !v);
                setSmartMenuOpen(false);
              }}
            >
              <Sparkles />
              State Art
            </button>
            {artMenuOpen && (
              <div className="absolute top-full left-0 z-40 mt-2 max-h-80 w-72 overflow-y-auto rounded-lg border-2 border-border bg-card p-2.5 shadow-paper-ink">
                <p className="mb-2 text-xs font-extrabold">
                  Chọn State Art để ghim
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {(Object.entries(stateArts) as [StateArtId, string][]).map(
                    ([kind, label]) => (
                      <button
                        type="button"
                        key={kind}
                        className="flex flex-col items-center gap-1 rounded-md border border-[#ded4e4] bg-white p-1.5 text-[11px] font-bold hover:border-border hover:bg-primary/30"
                        onClick={() => {
                          add('art', { art: kind });
                          setArtMenuOpen(false);
                        }}
                      >
                        <StateArt kind={kind} className="h-12 w-full" />
                        <span>{label}</span>
                      </button>
                    ),
                  )}
                </div>
              </div>
            )}
          </div>
          {isTutor && (
            <div className="relative">
              <button
                type="button"
                className="btn"
                aria-expanded={smartMenuOpen}
                onClick={() => {
                  setSmartMenuOpen((v) => !v);
                  setArtMenuOpen(false);
                }}
              >
                <BellRing />
                Thông minh
              </button>
              {smartMenuOpen && (
                <div className="absolute top-full left-0 z-40 mt-2 w-60 rounded-lg border-2 border-border bg-card p-2 shadow-paper-ink">
                  <p className="mb-1.5 px-1 text-xs font-extrabold">
                    Ghi chú liên kết nghiệp vụ
                  </p>
                  <div className="flex flex-col gap-1">
                    {(
                      [
                        ['reminder', 'Nhắc việc / Lặp lại', Bell],
                        ['student_note', 'Ghi chú học sinh', UserRound],
                        ['session_pin', 'Ghim buổi học', CalendarDays],
                        ['debt_pin', 'Ghim công nợ', Wallet],
                        ['task_pin', 'Ghim công việc', ListTodo],
                      ] as const
                    ).map(([smartType, label, ItemIcon]) => (
                      <button
                        key={smartType}
                        type="button"
                        className="flex items-center gap-2 rounded px-2 py-1.5 text-left text-xs font-bold hover:bg-primary/35"
                        onClick={() => {
                          add(smartType);
                          setSmartMenuOpen(false);
                        }}
                      >
                        <ItemIcon
                          className="size-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          <button
            type="button"
            className={`btn ${drawOpen ? 'primary' : ''}`}
            aria-pressed={drawOpen}
            onClick={() => {
              const next = !drawOpen;
              setDrawOpen(next);
              setDrawTool(next ? 'pen' : 'select');
            }}
          >
            <Pencil />
            Vẽ tay
          </button>
          <button
            className="btn"
            disabled={!historyAvailability.undo}
            aria-label="Hoàn tác"
            onClick={() => history(true)}
          >
            <Undo2 />
          </button>
          <button
            className="btn"
            disabled={!historyAvailability.redo}
            aria-label="Làm lại"
            onClick={() => history(false)}
          >
            <Redo2 />
          </button>
          <span className="spacer" />
          <SelectDropdown
            value={board.bg}
            className="w-[160px]"
            onChange={(val) => {
              record();
              update({
                ...boardRef.current,
                bg: val as Board['bg'],
              });
            }}
            options={Object.entries(backgrounds).map(([v, l]) => ({
              value: v,
              label: l,
            }))}
          />
          <button
            className="btn"
            aria-label="Bật/tắt tùy chỉnh"
            aria-expanded={panel}
            onClick={() => setPanel(!panel)}
          >
            <SlidersHorizontal />
          </button>
          <button
            className="btn"
            aria-label="Khôi phục bản sao"
            onClick={() => importInput.current?.click()}
          >
            <Upload />
          </button>
        </div>
        {drawOpen && (
          <div className="draw-bar" role="toolbar" aria-label="Công cụ vẽ tay">
            <button
              type="button"
              className={`btn ${drawTool === 'select' ? 'primary' : ''}`}
              onClick={() => setDrawTool('select')}
            >
              <MousePointer />
              Chọn thẻ
            </button>
            <button
              type="button"
              className={`btn ${drawTool === 'pen' ? 'primary' : ''}`}
              onClick={() => setDrawTool('pen')}
            >
              <Pencil />
              Bút
            </button>
            <button
              type="button"
              className={`btn ${drawTool === 'highlighter' ? 'primary' : ''}`}
              onClick={() => setDrawTool('highlighter')}
            >
              <Highlighter />
              Highlight
            </button>
            <button
              type="button"
              className={`btn ${drawTool === 'arrow' ? 'primary' : ''}`}
              onClick={() => setDrawTool('arrow')}
            >
              <ArrowUpRight />
              Mũi tên
            </button>
            <button
              type="button"
              className={`btn ${drawTool === 'rect' ? 'primary' : ''}`}
              onClick={() => setDrawTool('rect')}
            >
              <Square />
              Khung vuông
            </button>
            <button
              type="button"
              className={`btn ${drawTool === 'circle' ? 'primary' : ''}`}
              onClick={() => setDrawTool('circle')}
            >
              <Circle />
              Khoanh tròn
            </button>
            <button
              type="button"
              className={`btn ${drawTool === 'eraser' ? 'primary' : ''}`}
              onClick={() => setDrawTool('eraser')}
            >
              <Eraser />
              Tẩy
            </button>
            <span className="sep" />
            <div className="flex flex-wrap items-center gap-1.5">
              {strokeColors.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`Màu vẽ ${c}`}
                  className={`draw-color ${drawColor === c ? 'active' : ''}`}
                  style={{ background: c }}
                  onClick={() => setDrawColor(c)}
                />
              ))}
              <label
                title="Chọn màu tùy ý"
                className="relative inline-flex cursor-pointer items-center"
              >
                <span className="sr-only">Chọn màu tùy ý</span>
                <input
                  type="color"
                  aria-label="Chọn màu vẽ tùy ý"
                  value={drawColor}
                  onChange={(e) => setDrawColor(e.target.value)}
                  className="h-6 w-6 cursor-pointer rounded-full border-2 border-border bg-transparent p-0"
                />
              </label>
            </div>
            {(board.strokes?.length ?? 0) > 0 && (
              <button
                type="button"
                className="btn ml-auto"
                onClick={clearAllStrokes}
              >
                <Trash2 />
                Xóa nét vẽ
              </button>
            )}
          </div>
        )}
        <div className={`workspace ${panel ? '' : 'hide-panel'}`}>
          <div
            ref={viewport}
            className="viewport"
            onDragOver={(e) => {
              if (e.dataTransfer.types.includes('Files')) e.preventDefault();
            }}
            onDrop={(e) => {
              e.preventDefault();
              const file = Array.from(e.dataTransfer.files).find((f) =>
                f.type.startsWith('image/'),
              );
              const el = e.currentTarget.querySelector('.board');
              if (file && el) {
                const b = el.getBoundingClientRect();
                void photo(file, null, {
                  x: clamp((e.clientX - b.left) / zoom - 50, 0, 882),
                  y: clamp((e.clientY - b.top) / zoom - 50, 32, 524),
                });
              }
            }}
          >
            <div
              className="stage"
              data-bg={board.bg}
              style={
                {
                  width: boardWidth * zoom,
                  height: boardHeight * zoom,
                  '--pb-zoom': zoom,
                } as React.CSSProperties
              }
            >
              <div
                className="board"
                data-bg={board.bg}
                style={{
                  width: boardWidth,
                  height: boardHeight,
                  transform: `scale(${zoom})`,
                }}
                onPointerDown={(e) => {
                  if (!(e.target as HTMLElement).closest('.item'))
                    setSelected(null);
                }}
              >
                <div className="board-caption">
                  {snapshot.title || 'Góc của mình'}
                </div>
                <div className="board-hint">Kéo thả để sắp xếp ✧</div>
                {board.items.map((entry) => (
                  <article
                    key={entry.id}
                    tabIndex={0}
                    role="group"
                    aria-label={
                      entry.type === 'photo'
                        ? `Ảnh ${entry.caption}`
                        : entry.title || 'Giấy ghi chú'
                    }
                    data-item-id={entry.id}
                    className={`item ${entry.type} ${selected === entry.id ? 'selected' : ''}`}
                    style={
                      {
                        left: entry.x,
                        top: entry.y,
                        width: entry.w,
                        height: entry.h,
                        '--rot': `${entry.rot}deg`,
                        '--paper': entry.color,
                        '--att': entry.attColor,
                      } as CSSProperties
                    }
                    onFocus={() => setSelected(entry.id)}
                    onPointerDown={(e) => pointerDown(e, entry)}
                    onPointerMove={pointerMove}
                    onPointerUp={finishPointer}
                    onPointerCancel={finishPointer}
                    onLostPointerCapture={finishPointer}
                    onDoubleClick={() => {
                      setSelected(entry.id);
                      setPanel(true);
                    }}
                    onKeyDown={(e) => {
                      if ((e.target as HTMLElement).closest('input,button'))
                        return;
                      if (e.key === 'Enter') {
                        setSelected(entry.id);
                        setPanel(true);
                      }
                      const step = e.shiftKey ? 20 : 5;
                      const delta: Record<string, [number, number]> = {
                        ArrowLeft: [-step, 0],
                        ArrowRight: [step, 0],
                        ArrowUp: [0, -step],
                        ArrowDown: [0, step],
                      };
                      if (delta[e.key]) {
                        e.preventDefault();
                        record();
                        update({
                          ...boardRef.current,
                          items: boardRef.current.items.map((i) =>
                            i.id === entry.id
                              ? {
                                  ...i,
                                  x: clamp(
                                    i.x + delta[e.key][0],
                                    0,
                                    BOARD_MAX_W - i.w,
                                  ),
                                  y: clamp(
                                    i.y + delta[e.key][1],
                                    32,
                                    BOARD_MAX_H - i.h,
                                  ),
                                }
                              : i,
                          ),
                        });
                      }
                    }}
                  >
                    <div
                      className={`paper ${entry.paper}`}
                      data-frame={
                        entry.type === 'photo'
                          ? (entry.photo_frame ?? 'classic')
                          : undefined
                      }
                    >
                      {entry.type === 'reminder' ||
                      entry.type === 'student_note' ||
                      entry.type === 'session_pin' ||
                      entry.type === 'debt_pin' ||
                      entry.type === 'task_pin' ? (
                        <SmartCardContent entry={entry} context={context} />
                      ) : entry.type === 'string' ? (
                        <StringCardContent entry={entry} />
                      ) : entry.type === 'event' ? (
                        <EventCardContent entry={entry} />
                      ) : entry.type === 'goal' ? (
                        <GoalCardContent entry={entry} onAdjust={adjustGoal} />
                      ) : entry.type === 'quote' ? (
                        <>
                          <div className="quote-mark">“</div>
                          <div
                            className={`quote-text ${entry.font === 'hand' ? 'hand' : ''}`}
                          >
                            {entry.text || 'Viết câu nói truyền cảm hứng…'}
                          </div>
                          {entry.date && (
                            <div className="quote-author">♡ {entry.date}</div>
                          )}
                        </>
                      ) : entry.type === 'habit' ? (
                        <>
                          <div className="habit-title">
                            {entry.title || 'HABIT TRACKER'}
                          </div>
                          <div
                            className="habit-days"
                            onPointerDown={(e) => e.stopPropagation()}
                          >
                            {HABIT_DAYS.map((dayLabel, dayIdx) => {
                              const checked = Boolean(
                                entry.habit_days?.[dayIdx],
                              );
                              return (
                                <div key={dayLabel} className="habit-day">
                                  <span>{dayLabel}</span>
                                  <button
                                    type="button"
                                    aria-pressed={checked}
                                    aria-label={`${dayLabel} ${checked ? 'đã xong' : 'chưa xong'}`}
                                    className={`habit-box ${checked ? 'checked' : ''}`}
                                    onClick={() =>
                                      toggleHabitDay(entry.id, dayIdx)
                                    }
                                  >
                                    {checked ? '✓' : ''}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                          <div className="habit-label">
                            {entry.text || 'Thói quen mỗi ngày'}
                          </div>
                        </>
                      ) : entry.type === 'art' ? (
                        <>
                          <StateArt
                            kind={entry.art ?? 'empty'}
                            className="min-h-0 w-full flex-1"
                          />
                          {entry.caption && (
                            <div className="art-caption">{entry.caption}</div>
                          )}
                        </>
                      ) : entry.type === 'photo' ? (
                        <>
                          <img
                            className="photo-image"
                            src={entry.image}
                            alt={entry.caption || 'Ảnh Polaroid'}
                            draggable={false}
                          />
                          <div className="photo-caption">{entry.caption}</div>
                        </>
                      ) : (
                        <>
                          <h3 className="note-title">
                            {entry.title || 'Giấy ghi chú'}
                          </h3>
                          <div
                            className={`note-text ${entry.font === 'hand' ? 'hand' : ''}`}
                          >
                            {entry.type === 'list'
                              ? entry.checks.map((c, j) => (
                                  <label
                                    key={j}
                                    className={`checkline ${c.done ? 'done' : ''}`}
                                  >
                                    <input
                                      type="checkbox"
                                      checked={c.done}
                                      onChange={() => {
                                        record();
                                        update({
                                          ...boardRef.current,
                                          items: boardRef.current.items.map(
                                            (i) =>
                                              i.id === entry.id
                                                ? {
                                                    ...i,
                                                    checks: i.checks.map(
                                                      (check, k) =>
                                                        k === j
                                                          ? {
                                                              ...check,
                                                              done: !check.done,
                                                            }
                                                          : check,
                                                    ),
                                                  }
                                                : i,
                                          ),
                                        });
                                      }}
                                    />
                                    <span>{c.text}</span>
                                  </label>
                                ))
                              : entry.text || 'Viết một điều bạn muốn nhớ…'}
                          </div>
                          {entry.type === 'list' && entry.checks.length > 0 && (
                            <div className="list-summary">
                              {entry.checks.filter((c) => c.done).length}/
                              {entry.checks.length} hoàn thành
                            </div>
                          )}
                          {entry.date && (
                            <div className="note-date">{entry.date}</div>
                          )}
                        </>
                      )}
                    </div>
                    <Decoration
                      type={entry.attachment}
                      color={entry.attColor}
                    />
                    <button
                      type="button"
                      className="resize"
                      aria-label="Thay đổi kích thước"
                    />
                  </article>
                ))}
                <svg
                  viewBox={`0 0 ${boardWidth} ${boardHeight}`}
                  className={`board-draw-layer ${drawTool !== 'select' ? 'active' : ''} ${drawTool === 'eraser' ? 'eraser' : ''}`}
                  onPointerDown={drawPointerDown}
                  onPointerMove={drawPointerMove}
                  onPointerUp={drawPointerUp}
                  onPointerCancel={drawPointerUp}
                >
                  {(board.strokes ?? []).map((s) => renderStrokeElement(s))}
                  {draftStroke && renderStrokeElement(draftStroke)}
                </svg>
              </div>
            </div>
            {!board.items.length && !(board.strokes?.length ?? 0) && (
              <div className="absolute inset-0 grid place-items-center p-6">
                <EmptyState
                  framed={false}
                  title="Góc ghi chú đang trống"
                  description="Thêm một tờ giấy note, checklist hoặc tấm ảnh Polaroid để bắt đầu."
                  action={
                    <Button size="sm" onClick={() => add('note')}>
                      <Plus className="size-4" aria-hidden="true" />
                      Thêm giấy note
                    </Button>
                  }
                />
              </div>
            )}
          </div>
          {panel && (
            <PinboardEditor
              item={item}
              context={context}
              patch={patch}
              action={action}
              beginEdit={record}
              close={() => setPanel(false)}
              replacePhoto={() => {
                replaceId.current = selected;
                photoInput.current?.click();
              }}
            />
          )}
        </div>
        <div className="bottomline">
          <span>
            {board.items.filter((i) => i.type === 'note').length} note ·{' '}
            {board.items.filter((i) => i.type === 'list').length} checklist ·{' '}
            {board.items.filter((i) => i.type === 'photo').length} ảnh
          </span>
          <span className="zoom">
            <button
              aria-label="Thu nhỏ"
              onClick={() => setZoom((z) => clamp(z - 0.1, 0.25, 1.65))}
            >
              −
            </button>
            <b>{Math.round(zoom * 100)}%</b>
            <button
              aria-label="Phóng to"
              onClick={() => setZoom((z) => clamp(z + 0.1, 0.25, 1.65))}
            >
              +
            </button>
            <button
              aria-label="Vừa bảng"
              onClick={() =>
                setZoom(
                  clamp(
                    (viewport.current?.clientWidth ?? 1120) / 1120,
                    0.25,
                    1.65,
                  ),
                )
              }
            >
              <Maximize size={15} />
            </button>
          </span>
          <span>Nhấp đúp để sửa · Del để xóa · Ctrl/⌘ Z để hoàn tác</span>
        </div>
      </section>
      <PinboardBoardsList
        boards={boards}
        activeBoardId={snapshot.id}
        creatingBoard={creatingBoard}
        deletingBoard={deletingBoard}
        onSelectBoard={onSelectBoard}
        onCreateBoard={onCreateBoard}
        onRenameBoard={onRenameBoard}
        onDeleteBoard={onDeleteBoard}
      />
      <input
        ref={photoInput}
        hidden
        type="file"
        accept="image/*"
        disabled={uploading}
        aria-label="Chọn ảnh Polaroid"
        onChange={(e) => {
          const file = e.target.files?.[0],
            target = replaceId.current;
          replaceId.current = null;
          e.target.value = '';
          if (file) void photo(file, target);
        }}
      />
      <input
        ref={importInput}
        hidden
        type="file"
        accept=".json,application/json"
        aria-label="Chọn bản sao bảng"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (!file) return;
          try {
            if (file.size > 30 * 1024 * 1024) throw Error();
            setRestore(parseBoard(JSON.parse(await file.text())));
          } catch {
            toast.error('Bản sao không hợp lệ hoặc vượt quá 30 MB.');
          }
        }}
      />
      <Dialog
        open={restore !== null}
        onOpenChange={(open) => {
          if (!open && !restoring) setRestore(null);
        }}
        title="Khôi phục bảng ghi chú"
        description="Bản sao sẽ thay bảng hiện tại. Bạn có thể hoàn tác sau khi khôi phục."
        footer={
          <>
            <Button
              variant="secondary"
              disabled={restoring}
              onClick={() => setRestore(null)}
            >
              Hủy
            </Button>
            <Button loading={restoring} onClick={() => void restoreBoard()}>
              Khôi phục
            </Button>
          </>
        }
      >
        Bản sao có {restore?.items.length ?? 0} tờ giấy và ảnh.
      </Dialog>
    </div>
  );
}
