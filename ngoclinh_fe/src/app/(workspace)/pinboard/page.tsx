import { AuthGuard } from '@/features/auth/components/auth-guard';
import { PinboardView } from '@/features/pinboard/components/pinboard-view';
export const metadata = { title: 'Góc ghi chú' };
export default function PinboardPage() {
  return (
    <AuthGuard>
      <PinboardView />
    </AuthGuard>
  );
}
