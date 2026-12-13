import { AuthGuard } from '@/features/auth/components/auth-guard';
import { ScheduleView } from '@/features/schedule/components/schedule-view';

export default function SchedulePage() {
  return (
    <AuthGuard role="tutor">
      <ScheduleView />
    </AuthGuard>
  );
}
