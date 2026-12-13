import { AuthGuard } from '@/features/auth/components/auth-guard';
import { ReportsView } from '@/features/reports/components/reports-view';

export default function ReportsPage() {
  return (
    <AuthGuard role="tutor">
      <ReportsView />
    </AuthGuard>
  );
}
