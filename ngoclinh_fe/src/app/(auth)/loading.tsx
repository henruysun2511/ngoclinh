import { LoadingState } from '@/components/common/states';

export default function Loading() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl items-center justify-center px-6 py-12">
      <div className="w-full">
        <LoadingState framed />
      </div>
    </main>
  );
}
