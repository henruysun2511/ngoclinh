export type PaymentsTab = 'debts' | 'by_student' | 'payments';

export const DEBT_STATUS_OPTIONS = [
  { value: '', label: 'Mọi trạng thái' },
  { value: 'UNPAID', label: 'Chưa đóng' },
  { value: 'PARTIAL', label: 'Đóng một phần' },
  { value: 'PAID', label: 'Đã đóng đủ' },
];

export const PAYMENT_METHOD_OPTIONS = [
  { value: '', label: 'Mọi phương thức' },
  { value: 'BANK_TRANSFER', label: 'Chuyển khoản' },
  { value: 'CASH', label: 'Tiền mặt' },
  { value: 'OTHER', label: 'Khác' },
];

export const PAYMENT_STATUS_OPTIONS = [
  { value: '', label: 'Mọi giao dịch' },
  { value: 'ACTIVE', label: 'Có hiệu lực' },
  { value: 'VOID', label: 'Đã hủy' },
];
