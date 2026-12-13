import type { AuditAction, AuditModuleName } from '../types/audit.types';

export const MODULE_OPTIONS: { value: '' | AuditModuleName; label: string }[] = [
  { value: '', label: 'Tất cả module' },
  { value: 'AUTH', label: 'Xác thực' },
  { value: 'USERS', label: 'Tài khoản' },
  { value: 'STUDENTS', label: 'Học sinh' },
  { value: 'SCHEDULE', label: 'Lịch dạy' },
  { value: 'SESSIONS', label: 'Buổi học' },
  { value: 'TUITION', label: 'Học phí' },
  { value: 'PAYMENTS', label: 'Thanh toán' },
  { value: 'SETTINGS', label: 'Cài đặt' },
  { value: 'TASKS', label: 'Sổ công việc' },
  { value: 'BROADCASTS', label: 'Thông điệp' },
];

export const ACTION_OPTIONS: { value: '' | AuditAction; label: string }[] = [
  { value: '', label: 'Tất cả hành động' },
  { value: 'LOGIN', label: 'Đăng nhập' },
  { value: 'PASSWORD_CHANGE', label: 'Đổi mật khẩu' },
  { value: 'CREATE', label: 'Tạo mới' },
  { value: 'UPDATE', label: 'Cập nhật' },
  { value: 'DELETE', label: 'Xóa' },
  { value: 'STATUS_CHANGE', label: 'Đổi trạng thái' },
  { value: 'FINALIZE', label: 'Chốt kỳ' },
  { value: 'ADJUST', label: 'Điều chỉnh' },
  { value: 'VOID', label: 'Hủy giao dịch' },
  { value: 'BROADCAST', label: 'Phát thông điệp' },
];
