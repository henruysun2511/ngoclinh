import { cn } from '@/lib/utils';
export function Badge({
  tone = 'yellow',
  className,
  ...props
}: React.ComponentProps<'span'> & {
  tone?: 'yellow' | 'pink' | 'mint' | 'neutral';
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 whitespace-nowrap border-[1.5px] px-[7px] py-[2px] text-[11px] leading-[1.6] font-bold',
        {
          yellow: 'bg-primary',
          pink: 'bg-pink',
          mint: 'bg-mint',
          neutral: 'bg-card',
        }[tone],
        className,
      )}
      {...props}
    />
  );
}
