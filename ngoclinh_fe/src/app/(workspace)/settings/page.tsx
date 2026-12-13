import { AuthGuard } from '@/features/auth/components/auth-guard';
import { SettingsView } from '@/features/settings/components/settings-view';

export const metadata = { title: 'Cài đặt' };

export default function SettingsPage() {
  return (
    <AuthGuard role="tutor">
      <SettingsView />
    </AuthGuard>
  );
}
