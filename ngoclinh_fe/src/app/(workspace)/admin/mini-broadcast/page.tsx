import { AuthGuard } from '@/features/auth/components/auth-guard';
import { AdminMiniBroadcastView } from '@/features/broadcasts/components/admin-mini-broadcast-view';

export default function AdminMiniBroadcastPage() {
  return (
    <AuthGuard role="admin">
      <AdminMiniBroadcastView />
    </AuthGuard>
  );
}
