import { PageHeader } from '@/components/common/page-header';
import { Card } from '@/components/ui/card';
import { PasswordForm } from '@/features/auth/components/password-form';
export default function ChangePasswordPage() {
  return (
    <>
      <PageHeader
        title="Đổi mật khẩu"
        description="Sau khi đổi mật khẩu, bạn cần đăng nhập lại trên tất cả thiết bị."
      />
      <Card tone="mint" className="max-w-lg">
        <PasswordForm mode="change" />
      </Card>
    </>
  );
}
