import { AuthGuard } from '@/features/auth/components/auth-guard';
import { ChatWorkspace } from '@/features/chat/components/chat-workspace';

export default function ChatPage() {
  return (
    <AuthGuard>
      <ChatWorkspace />
    </AuthGuard>
  );
}
