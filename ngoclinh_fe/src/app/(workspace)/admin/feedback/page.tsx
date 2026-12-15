import { AuthGuard } from "@/features/auth/components/auth-guard";
import { AdminFeedbackView } from "@/features/feedback/components/admin-feedback-view";

export default function AdminFeedbackPage() {
  return (
    <AuthGuard role="admin">
      <AdminFeedbackView />
    </AuthGuard>
  );
}
