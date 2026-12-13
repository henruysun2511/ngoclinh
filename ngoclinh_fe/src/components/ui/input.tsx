import { cn } from '@/lib/utils';
const fieldStyle =
  'h-10 w-full min-w-0 rounded-[3px] border-2 bg-white px-[11px] py-[9px] text-[13px] font-medium text-foreground shadow-[3px_3px_0_var(--primary)] placeholder:text-muted-foreground/75 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive';
export function Input({ className, ...props }: React.ComponentProps<'input'>) {
  return <input className={cn(fieldStyle, className)} {...props} />;
}
export function Textarea({
  className,
  ...props
}: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      className={cn(fieldStyle, 'h-auto min-h-28 resize-y', className)}
      {...props}
    />
  );
}
export function Select({
  className,
  ...props
}: React.ComponentProps<'select'>) {
  return <select className={cn(fieldStyle, 'py-2', className)} {...props} />;
}
export function Checkbox({
  className,
  ...props
}: Omit<React.ComponentProps<'input'>, 'type'>) {
  return (
    <input
      type="checkbox"
      className={cn('size-5 shrink-0 accent-pink-strong', className)}
      {...props}
    />
  );
}
