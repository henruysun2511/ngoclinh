import type { NotificationType } from '../types/notifications.types';

export function getNoticeSymbol(type: NotificationType): {
  symbol: string;
  bgClass: string;
} {
  if (type === 'DEBT') return { symbol: '₫', bgClass: 'bg-pink' };
  if (type === 'CONFIRM_LESSON') return { symbol: '✓', bgClass: 'bg-primary' };
  return { symbol: '!', bgClass: 'bg-primary' };
}
