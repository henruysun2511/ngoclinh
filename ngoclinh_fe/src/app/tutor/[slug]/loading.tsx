import { LoadingState } from '@/components/common/states';

export default function PublicTutorLoadingPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#fdf6fa] px-4 py-10">
      <div className="w-full max-w-xl">
        <LoadingState
          framed
          label="Loading tutor profile..."
          description="Preparing the tutor introduction page."
          note="Just a moment!"
        />
      </div>
    </main>
  );
}
