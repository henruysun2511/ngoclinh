import { AuthGuard } from '@/features/auth/components/auth-guard';
import { AdminAuditLogsView } from '@/features/audit/components/admin-audit-logs-view';

export default function AdminAuditLogsPage() {
  return (
    <AuthGuard role="admin">
      <AdminAuditLogsView />
    </AuthGuard>
  );
}
