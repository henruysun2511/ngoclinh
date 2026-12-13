import { AuthFrame } from '@/features/auth/components/auth-frame';
import { LoginForm } from '@/features/auth/components/login-form';

export const metadata = { title: 'Đăng nhập' };

export default function LoginPage() {
  return (
    <AuthFrame
      title="Chào mừng trở lại!"
      description="Đăng nhập để tiếp tục quản lý công việc giảng dạy."
    >
      <LoginForm />
    </AuthFrame>
  );
}
