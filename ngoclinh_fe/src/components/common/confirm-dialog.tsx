'use client';

import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Button } from '@/components/ui/button';

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  onConfirm,
  loading = false,
  confirmLabel = 'Xác nhận',
  cancelLabel = 'Quay lại',
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  onConfirm: () => void;
  loading?: boolean;
  confirmLabel?: string;
  cancelLabel?: string;
}) {
  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(value) => {
        if (!loading) onOpenChange(value);
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[#2d2540]/55" />
        <DialogPrimitive.Content className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-40px)] max-w-[460px] -translate-x-1/2 -translate-y-1/2 border-2 border-border bg-white p-[30px] text-foreground shadow-[8px_8px_0_var(--pink)]">
          <DialogPrimitive.Title className="mt-1 mb-2.5 text-[28px] leading-[1.2] font-extrabold">
            {title}
          </DialogPrimitive.Title>
          <DialogPrimitive.Description className="text-sm leading-6 text-muted-foreground">
            {description}
          </DialogPrimitive.Description>
          <div className="mt-[22px] flex flex-wrap gap-3">
            <Button
              type="button"
              variant="secondary"
              disabled={loading}
              className="flex-1"
              onClick={() => onOpenChange(false)}
            >
              {cancelLabel}
            </Button>
            <Button
              type="button"
              variant="destructive"
              loading={loading}
              className="flex-1"
              onClick={onConfirm}
            >
              {confirmLabel}
            </Button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
