import { Badge } from '@/components/ui/badge';
import type { LessonSource, LessonStatus } from '../types/schedule.types';

const STATUS_META: Record<
  LessonStatus,
  { label: string; tone: 'yellow' | 'mint' | 'pink' | 'neutral' }
> = {
  PENDING: { label: 'Chờ dạy', tone: 'yellow' },
  TAUGHT: { label: 'Đã dạy', tone: 'mint' },
  ABSENT: { label: 'Nghỉ học', tone: 'pink' },
  CANCELLED: { label: 'Đã hủy', tone: 'neutral' },
};

export function LessonStatusBadge({ status }: { status: LessonStatus }) {
  const meta = STATUS_META[status];
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}

export function LessonSourceBadge({ source }: { source: LessonSource }) {
  return source === 'RECURRING' ? (
    <Badge tone="mint">Lịch cố định</Badge>
  ) : (
    <Badge tone="neutral">Phát sinh</Badge>
  );
}

export const WEEKDAY_OPTIONS = [
  { value: '1', label: 'Thứ 2' },
  { value: '2', label: 'Thứ 3' },
  { value: '3', label: 'Thứ 4' },
  { value: '4', label: 'Thứ 5' },
  { value: '5', label: 'Thứ 6' },
  { value: '6', label: 'Thứ 7' },
  { value: '7', label: 'Chủ nhật' },
];

export function formatWeekday(weekday: number): string {
  return WEEKDAY_OPTIONS.find((item) => Number(item.value) === weekday)?.label ?? `Thứ ${weekday + 1}`;
}

export function toHcmDateYmd(isoOrDate: string | Date): string {
  const date = typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate;
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

export function toHcmTimeHm(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(iso));
}

export function formatHcmDateVi(isoOrYmd: string): string {
  const date =
    isoOrYmd.length === 10
      ? new Date(`${isoOrYmd}T00:00:00+07:00`)
      : new Date(isoOrYmd);
  return new Intl.DateTimeFormat('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

export function toHcmIso(dateYmd: string, timeHm: string): string {
  return `${dateYmd}T${timeHm}:00+07:00`;
}
