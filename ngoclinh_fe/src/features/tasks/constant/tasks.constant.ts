import type { TaskScope } from '../types/tasks.types';

export const SCOPES: { value: TaskScope; label: string; note: string }[] = [
  {
    value: 'overdue',
    label: 'Quá hạn',
    note: 'Mèo không muốn giục đâu, nhưng deadline đang nhìn cô kìa…',
  },
  {
    value: 'today',
    label: 'Đến hạn hôm nay',
    note: 'Từng việc nhỏ, một ngày thật gọn.',
  },
  {
    value: 'upcoming',
    label: 'Sắp đến hạn',
    note: 'Chuẩn bị trước cho 7 ngày sắp tới.',
  },
  {
    value: 'undated',
    label: 'Chưa đặt hạn',
    note: 'Những điều đang chờ một thời điểm phù hợp.',
  },
];
