import { LoadingState } from "@/components/common/states";

export default function Loading() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-3xl items-center justify-center px-6 py-12">
      <div className="w-full">
        <LoadingState framed />
      </div>
    </div>
  );
}
