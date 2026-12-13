import { toHcmDateYmd } from '../components/lesson-status-badge';

export function addDaysYmd(ymd: string, days: number): string {
  const d = new Date(`${ymd}T00:00:00+07:00`);
  d.setUTCDate(d.getUTCDate() + days);
  return toHcmDateYmd(d);
}

export function getMondayOfWeekYmd(ymd: string): string {
  const [y, m, dt] = ymd.split('-').map(Number);
  const utcDate = new Date(Date.UTC(y, m - 1, dt));
  const isoDay = utcDate.getUTCDay() === 0 ? 7 : utcDate.getUTCDay();
  utcDate.setUTCDate(utcDate.getUTCDate() - (isoDay - 1));
  return utcDate.toISOString().slice(0, 10);
}

export function getMonthRange(ymd: string): {
  gridStart: string;
  gridEnd: string;
} {
  const [y, m] = ymd.split('-').map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1));
  const last = new Date(Date.UTC(y, m, 0));
  const monthStart = first.toISOString().slice(0, 10);
  const gridStart = getMondayOfWeekYmd(monthStart);
  const lastDay = last.getUTCDay() === 0 ? 7 : last.getUTCDay();
  const gridEndDate = new Date(last);
  gridEndDate.setUTCDate(gridEndDate.getUTCDate() + (7 - lastDay));
  return {
    gridStart,
    gridEnd: gridEndDate.toISOString().slice(0, 10),
  };
}

export function buildDateList(fromYmd: string, toYmd: string): string[] {
  const list: string[] = [];
  let cursor = fromYmd;
  while (cursor <= toYmd && list.length < 42) {
    list.push(cursor);
    const [y, m, d] = cursor.split('-').map(Number);
    const next = new Date(Date.UTC(y, m - 1, d + 1));
    cursor = next.toISOString().slice(0, 10);
  }
  return list;
}
