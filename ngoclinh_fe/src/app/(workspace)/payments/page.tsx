import { AuthGuard } from '@/features/auth/components/auth-guard';
import { PaymentsView } from '@/features/payments/components/payments-view';

export default function PaymentsPage() {
  return (
    <AuthGuard role="tutor">
      <PaymentsView />
    </AuthGuard>
  );
}
