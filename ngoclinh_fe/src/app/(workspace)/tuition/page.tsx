import { AuthGuard } from '@/features/auth/components/auth-guard';
import { TuitionView } from '@/features/tuition/components/tuition-view';

export default function TuitionPage() {
  return (
    <AuthGuard role="tutor">
      <TuitionView />
    </AuthGuard>
  );
}
