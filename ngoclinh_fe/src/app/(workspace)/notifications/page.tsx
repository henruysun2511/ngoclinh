import { AuthGuard } from '@/features/auth/components/auth-guard';
import { NotificationsView } from '@/features/notifications/components/notifications-view';

export default function NotificationsPage() {
  return (
    <AuthGuard role="tutor">
      <NotificationsView />
    </AuthGuard>
  );
}
