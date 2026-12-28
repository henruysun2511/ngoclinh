import { AuthGuard } from '@/features/auth/components/auth-guard';
import { TutorIntroWorkspace } from '@/features/tutor-intro/components/tutor-intro-workspace';

export const metadata = { title: 'Trang giới thiệu' };

export default function IntroPage() {
  return (
    <AuthGuard role="tutor">
      <TutorIntroWorkspace />
    </AuthGuard>
  );
}
