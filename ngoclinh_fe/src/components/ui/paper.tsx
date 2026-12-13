import { cn } from '@/lib/utils';
export function NotebookPaper({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn('notebook-paper', className)}>
      <span className="paper-tape" aria-hidden />
      {children}
    </div>
  );
}
export function StickyNote({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn('sticky-note font-hand text-2xl leading-snug', className)}
    >
      {children}
    </div>
  );
}
export function HighlightText({ children }: { children: React.ReactNode }) {
  return <span className="highlight-text">{children}</span>;
}
