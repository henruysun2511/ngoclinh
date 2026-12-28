import Link from 'next/link';
import { ErrorState } from '@/components/common/states';
import { buttonVariants } from '@/components/ui/button';

export default function TutorNotFoundPage() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl items-center justify-center px-6 py-12">
      <div className="w-full">
        <ErrorState
          badge="404"
          art="404"
          title="Tutor page not found"
          message="This tutor profile may be set to private or the link is no longer available."
          note="Let's head back!"
          action={
            <Link href="/" className={buttonVariants()}>
              Back to Home
            </Link>
          }
        />
      </div>
    </main>
  );
}
