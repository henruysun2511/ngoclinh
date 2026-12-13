import { AuthGuard } from '@/features/auth/components/auth-guard';
import { AdminMessagesView } from '@/features/broadcasts/components/admin-messages-view';

export default function AdminBroadcastPage() {
  return (
    <AuthGuard role="admin">
      <AdminMessagesView />
    </AuthGuard>
  );
}
