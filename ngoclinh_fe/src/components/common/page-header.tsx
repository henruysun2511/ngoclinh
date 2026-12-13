import { HighlightText } from '@/components/ui/paper';

export function PageHeader({
  title,
  description,
  action,
  eyebrow,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
  eyebrow?: string;
}) {
  return (
    <header className="mb-5 flex flex-wrap items-center justify-between gap-4">
      <div>
        {eyebrow && (
          <p className="mb-2 text-[10px] font-extrabold uppercase tracking-[0.15em] text-muted-foreground">
            {eyebrow}
          </p>
        )}
        <h1 className="text-[30px] leading-[1.15] font-extrabold min-[901px]:text-[38px]">
          <HighlightText>{title}</HighlightText>
        </h1>
        <p className="mt-1.5 max-w-xl text-[13px] leading-6 text-muted-foreground">
          {description}
        </p>
      </div>
      {action}
    </header>
  );
}
