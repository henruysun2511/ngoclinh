import { AuthFrame } from '@/features/auth/components/auth-frame';
import { ForgotPasswordForm } from '@/features/auth/components/forgot-password-form';
export const metadata = { title: 'Quên mật khẩu' };
export default function ForgotPage() {
  return (
    <AuthFrame
      panelTag="Khôi phục mật khẩu"
      title="Quên mật khẩu?"
      description="Nhập email đăng nhập để nhận hướng dẫn đặt lại mật khẩu."
    >
      <ForgotPasswordForm />
    </AuthFrame>
  );
}
