import { AuthFrame } from '@/features/auth/components/auth-frame';
import { PasswordForm } from '@/features/auth/components/password-form';
export const metadata = { title: 'Đặt lại mật khẩu' };
export default function ResetPage() {
  return (
    <AuthFrame
      panelTag="Đặt mật khẩu mới"
      title="Mật khẩu mới"
      description="Chọn mật khẩu mới để tiếp tục sử dụng sổ tay của bạn."
    >
      <PasswordForm mode="reset" />
    </AuthFrame>
  );
}
