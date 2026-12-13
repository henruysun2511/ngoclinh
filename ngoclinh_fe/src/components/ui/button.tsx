import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
export const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-1.5 rounded-sm border-2 px-3 py-1.5 text-xs leading-tight font-bold transition-[transform,box-shadow,background-color] disabled:pointer-events-none disabled:opacity-45 [&_svg]:size-4',
  {
    variants: {
      variant: {
        primary:
          'border-border bg-primary text-primary-foreground shadow-[var(--shadow-button)] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[1px_1px_0_var(--pink)]',
        secondary:
          'border-border bg-card text-foreground shadow-[3px_3px_0_var(--mint)] hover:bg-muted',
        pink: 'border-border bg-pink text-foreground shadow-[3px_3px_0_var(--border)] hover:bg-pink/80',
        destructive:
          'border-border bg-destructive text-destructive-foreground hover:brightness-95',
        ghost:
          'border-transparent bg-transparent text-foreground hover:bg-pink/20',
      },
      size: {
        sm: 'px-2 py-1 text-[11px] leading-tight shadow-[2px_2px_0_var(--pink)] [&_svg]:size-3.5',
        md: '',
        icon: 'size-8 p-1.5',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);
export function Button({
  className,
  variant,
  size,
  loading,
  children,
  disabled,
  type = 'button',
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & { loading?: boolean }) {
  return (
    <button
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && <span className="state-spinner small" aria-hidden="true" />}
      {children}
    </button>
  );
}
