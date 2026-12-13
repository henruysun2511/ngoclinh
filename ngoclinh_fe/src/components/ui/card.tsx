import { cn } from '@/lib/utils';
export type PaperTone = 'pink' | 'mint' | 'yellow' | 'none';
const shadows: Record<PaperTone, string> = {
  pink: 'shadow-paper-pink',
  mint: 'shadow-paper-mint',
  yellow: 'shadow-paper-yellow',
  none: '',
};
export function Card({
  className,
  tone = 'yellow',
  ...props
}: React.ComponentProps<'div'> & { tone?: PaperTone }) {
  return (
    <div
      className={cn('border-2 bg-card p-5 sm:p-6', shadows[tone], className)}
      {...props}
    />
  );
}
export function CardTitle({ className, ...props }: React.ComponentProps<'h2'>) {
  return <h2 className={cn('mb-4 text-xl', className)} {...props} />;
}
export function StatCard({
  label,
  value,
  detail,
  icon,
  tone = 'pink',
}: {
  label: string;
  value: string;
  detail?: string;
  icon: React.ReactNode;
  tone?: PaperTone;
}) {
  return (
    <Card tone={tone} className="relative">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          {label}
        </p>
        <span aria-hidden className="[&_svg]:size-5">
          {icon}
        </span>
      </div>
      <p className="text-4xl font-extrabold leading-tight">{value}</p>
      {detail && <p className="mt-2 text-xs text-muted-foreground">{detail}</p>}
    </Card>
  );
}
