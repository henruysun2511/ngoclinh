import { AuthGuard } from '@/features/auth/components/auth-guard';
import { AdminUsersView } from '@/features/users/components/admin-users-view';

export const metadata = { title: 'Quản lý tài khoản' };

export default function UsersPage() {
  return (
    <AuthGuard role="admin">
      <AdminUsersView />
    </AuthGuard>
  );
}
