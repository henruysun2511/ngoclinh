export const BUSINESS_TIMEZONE = 'Asia/Ho_Chi_Minh';

/** Chuyển thời hạn như 15m hoặc 7d sang mili giây. */
export function durationMs(value: string): number {
  const match = /^(\d+)(s|m|h|d)$/.exec(value);
  if (!match) throw new Error('Thời hạn phải có dạng 15m, 7d, 30s hoặc 1h');
  const unit: Record<string, number> = {
    s: 1000,
    m: 60000,
    h: 3600000,
    d: 86400000,
  };
  const result = Number(match[1]) * unit[match[2]];
  if (!Number.isSafeInteger(result) || result <= 0)
    throw new Error('Thời hạn không hợp lệ');
  return result;
}

/**
 * Định dạng Date sang YYYY-MM-DD theo múi giờ nghiệp vụ Asia/Ho_Chi_Minh.
 */
export function toBusinessDateString(date: Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: BUSINESS_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const year = parts.find((p) => p.type === 'year')?.value;
  const month = parts.find((p) => p.type === 'month')?.value;
  const day = parts.find((p) => p.type === 'day')?.value;
  return `${year}-${month}-${day}`;
}
