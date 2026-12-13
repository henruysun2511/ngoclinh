import { AuthGuard } from '@/features/auth/components/auth-guard';
import { SessionsView } from '@/features/sessions/components/sessions-view';

export default function SessionsPage() {
  return (
    <AuthGuard role="tutor">
      <SessionsView />
    </AuthGuard>
  );
}
