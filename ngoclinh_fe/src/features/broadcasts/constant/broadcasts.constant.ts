import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import type {
  BroadcastKind,
  BroadcastMotionDirection,
} from '../types/broadcast.types';

export const DIRECTION_OPTIONS: {
  value: BroadcastMotionDirection;
  label: string;
  Icon: typeof ArrowRight;
}[] = [
  { value: 'LEFT_TO_RIGHT', label: 'Ngang: Trái → Phải', Icon: ArrowRight },
  { value: 'RIGHT_TO_LEFT', label: 'Ngang: Phải → Trái', Icon: ArrowLeft },
  { value: 'TOP_TO_BOTTOM', label: 'Dọc: Trên → Dưới', Icon: ArrowDown },
  { value: 'BOTTOM_TO_TOP', label: 'Dọc: Dưới → Trên', Icon: ArrowUp },
];

export const KIND_LABELS: Record<BroadcastKind, string> = {
  info: 'Thông tin',
  cheer: 'Cổ vũ',
  warning: 'Lưu ý',
};
