import { SessionInitializer } from '@/app/providers';
import { AuthGuard } from '@/features/auth/components/auth-guard';
import { AppShell } from '@/components/layout/app-shell';
export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SessionInitializer>
      <AuthGuard>
        <AppShell>{children}</AppShell>
      </AuthGuard>
    </SessionInitializer>
  );
}
