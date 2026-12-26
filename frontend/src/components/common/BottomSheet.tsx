import type { ReactNode } from 'react';
import { useBackCloses } from '@/hooks/useBackCloses';
import { useReturnFocus } from '@/hooks/useReturnFocus';
import { Drawer } from 'vaul';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export interface BottomSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  /** What the phone's Back button does. Closes the sheet when left out; false keeps it open. */
  onBack?: () => void | false;
  className?: string;
}

/** Phones with Android shrink the page for the keyboard themselves (viewport tag in app.html). */
const isApple = /iP(hone|ad|od)|Macintosh/.test(navigator.userAgent);

/**
 * A panel for one short task. It can be dragged down, but the way out is the
 * visible Close button, so nobody needs to know the gesture.
 */
export default function BottomSheet({
  open,
  onOpenChange,
  title,
  description,
  children,
  onBack,
  className = '',
}: BottomSheetProps) {
  const { t } = useTranslation();
  const returnFocus = useReturnFocus();
  useBackCloses(open, onBack ?? (() => onOpenChange(false)));
  return (
    <Drawer.Root open={open} onOpenChange={onOpenChange} repositionInputs={isApple}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 z-50 bg-black/50" />
        <Drawer.Content
          tabIndex={-1}
          onOpenAutoFocus={returnFocus.onOpenAutoFocus}
          onCloseAutoFocus={returnFocus.onCloseAutoFocus}
          // Without a description Radix expects this to be explicitly absent.
          {...(description ? {} : { 'aria-describedby': undefined })}
          className={`fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[92dvh] w-full max-w-xl flex-col rounded-t-3xl bg-background focus:outline-none lg:bottom-[8vh] lg:max-h-[84dvh] lg:rounded-3xl lg:after:hidden! ${className}`}
        >
          <div
            data-testid="bottom-sheet-handle"
            aria-hidden="true"
            className="mx-auto mt-3 h-1 w-10 shrink-0 rounded-full bg-outline-variant lg:hidden"
          />
          <div className="flex flex-wrap-reverse items-end justify-between gap-x-3 px-5 pb-3 pt-3 lg:px-6 lg:pt-5">
            <div className="min-w-0 flex-1 basis-40 pt-2">
              <Drawer.Title className="text-lg font-bold text-foreground">{title}</Drawer.Title>
              {description && (
                <Drawer.Description className="text-sm text-muted-foreground">
                  {description}
                </Drawer.Description>
              )}
            </div>
            <Drawer.Close className="flex min-h-12 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
              <X className="h-5 w-5" aria-hidden="true" />
              {t('common.close')}
            </Drawer.Close>
          </div>
          <div className="min-h-0 flex-1 scroll-pb-28 overflow-y-auto overscroll-contain">
            {/* The padding is inside: on the scrolling box it would lift a sticky Save button. */}
            <div className="px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] pt-1 lg:px-6">
              {children}
            </div>
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
