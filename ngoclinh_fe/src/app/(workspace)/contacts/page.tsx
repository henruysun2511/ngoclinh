import { AuthGuard } from '@/features/auth/components/auth-guard';
import { TutorContactsView } from '@/features/tutor-contacts/components/tutor-contacts-view';

export const metadata = { title: 'Liên hệ tư vấn' };

export default function ContactsPage() {
  return (
    <AuthGuard role="tutor">
      <TutorContactsView />
    </AuthGuard>
  );
}
