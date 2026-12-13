'use client';

import * as DialogPrimitive from '@radix-ui/react-dialog';

export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  code = 'SỔ GIA SƯ',
  wide = false,
  footer,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  code?: string;
  wide?: boolean;
  footer?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[#2d2540]/55" />
        <DialogPrimitive.Content
          className={`fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-48px)] w-[calc(100%-34px)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto border-2 border-border bg-card p-0 text-foreground shadow-[8px_8px_0_var(--pink)] ${
            wide ? 'max-w-[940px]' : 'max-w-[650px]'
          }`}
        >
          <div className="flex items-center justify-between gap-2.5 border-b-2 border-border bg-primary px-4 py-3.5 text-[#2d2540] sm:px-[22px] sm:py-[17px]">
            <div className="min-w-0">
              {code && (
                <small className="block text-[10px] font-bold tracking-[0.09em] uppercase">
                  {code}
                </small>
              )}
              <DialogPrimitive.Title className="my-[3px] text-[22px] leading-[1.2] font-extrabold">
                {title}
              </DialogPrimitive.Title>
            </div>
            <DialogPrimitive.Close asChild>
              <button
                type="button"
                aria-label="Đóng"
                className="cursor-pointer border-0 bg-transparent text-[28px] leading-none text-[#2d2540]"
              >
                ×
              </button>
            </DialogPrimitive.Close>
          </div>

          <div className="min-w-0 p-4 sm:p-[22px]">
            {description ? (
              <DialogPrimitive.Description className="mb-4 text-[13px] leading-6 text-muted-foreground">
                {description}
              </DialogPrimitive.Description>
            ) : (
              <DialogPrimitive.Description className="sr-only">
                {title}
              </DialogPrimitive.Description>
            )}
            {children}
          </div>

          {footer && (
            <div className="sticky bottom-0 flex flex-wrap justify-end gap-[9px] border-t-2 border-border bg-background px-4 py-3 sm:px-[22px] sm:py-3.5">
              {footer}
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
