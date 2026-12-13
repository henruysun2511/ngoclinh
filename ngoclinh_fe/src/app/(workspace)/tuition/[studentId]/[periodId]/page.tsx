import { AuthGuard } from '@/features/auth/components/auth-guard';
import { TuitionDetailView } from '@/features/tuition/components/tuition-detail-view';

export default async function TuitionDetailPage({
  params,
}: {
  params: Promise<{ studentId: string; periodId: string }>;
}) {
  const { studentId, periodId } = await params;

  return (
    <AuthGuard role="tutor">
      <TuitionDetailView studentId={studentId} periodId={periodId} />
    </AuthGuard>
  );
}
