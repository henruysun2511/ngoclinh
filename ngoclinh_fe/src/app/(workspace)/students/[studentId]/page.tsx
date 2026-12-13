import { AuthGuard } from '@/features/auth/components/auth-guard';
import { StudentDetailView } from '@/features/students/components/student-detail-view';

export const metadata = { title: 'Chi tiết học sinh' };

export default async function StudentDetailPage({
  params,
}: {
  params: Promise<{ studentId: string }>;
}) {
  const { studentId } = await params;
  return (
    <AuthGuard role="tutor">
      <StudentDetailView studentId={studentId} />
    </AuthGuard>
  );
}
