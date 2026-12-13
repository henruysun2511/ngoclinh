import { AuthGuard } from '@/features/auth/components/auth-guard';
import { StudentsView } from '@/features/students/components/students-view';

export const metadata = { title: 'Học sinh' };

export default function StudentsPage() {
  return (
    <AuthGuard role="tutor">
      <StudentsView />
    </AuthGuard>
  );
}
