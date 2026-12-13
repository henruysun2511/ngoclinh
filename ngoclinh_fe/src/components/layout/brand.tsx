import { BookOpen } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="grid size-9 shrink-0 -rotate-6 place-items-center rounded-[12px_12px_12px_3px] border-2 bg-primary">
        <BookOpen className="size-5" aria-hidden />
      </span>
      <span className={cn(compact && 'min-[901px]:hidden')}>
        <span className="block text-lg font-extrabold leading-tight tracking-tight">
          Ngọc Linh<span className="text-pink-strong">.</span>
        </span>
        <span className="font-hand text-base leading-tight">sổ tay gia sư</span>
      </span>
    </span>
  );
}
