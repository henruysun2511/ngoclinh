export type ReportTab = 'teaching' | 'fees' | 'income' | 'debt';
export type GroupBy = 'day' | 'week' | 'month';

export const GROUP_OPTIONS = [
  { value: 'day', label: 'Theo ngày' },
  { value: 'week', label: 'Theo tuần' },
  { value: 'month', label: 'Theo tháng' },
];
