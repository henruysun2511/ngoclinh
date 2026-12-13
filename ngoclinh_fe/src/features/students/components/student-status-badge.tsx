import { Badge } from '@/components/ui/badge';
import type { StudentStatus } from '../types/student.types';

export const STUDENT_STATUS_META: Record<
  StudentStatus,
  { label: string; tone: 'mint' | 'yellow' | 'neutral' }
> = {
  ACTIVE: { label: 'Đang học', tone: 'mint' },
  PAUSED: { label: 'Tạm nghỉ', tone: 'yellow' },
  STOPPED: { label: 'Ngừng học', tone: 'neutral' },
};

export function StudentStatusBadge({ status }: { status: StudentStatus }) {
  const meta = STUDENT_STATUS_META[status] ?? STUDENT_STATUS_META.ACTIVE;
  return <Badge tone={meta.tone}>{meta.label}</Badge>;
}

export function formatVnd(amount: string | number | null | undefined): string {
  if (amount === null || amount === undefined || amount === '') {
    return 'Chưa thiết lập';
  }
  const num = typeof amount === 'string' ? Number(amount) : amount;
  if (!Number.isFinite(num)) return '—';
  return `${new Intl.NumberFormat('vi-VN').format(num)} đ`;
}
