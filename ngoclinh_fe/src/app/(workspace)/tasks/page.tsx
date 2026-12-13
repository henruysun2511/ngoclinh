import { Suspense } from 'react';
import { AuthGuard } from '@/features/auth/components/auth-guard';
import { LoadingState } from '@/components/common/states';
import { TasksView } from '@/features/tasks/components/tasks-view';

export const metadata = { title: 'Sổ công việc' };

export default function TasksPage() {
  return (
    <AuthGuard role="tutor">
      <Suspense fallback={<LoadingState label="Đang mở sổ công việc…" />}>
        <TasksView />
      </Suspense>
    </AuthGuard>
  );
}
