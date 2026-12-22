import type { ReactNode } from 'react';
import { AlertDialog } from 'radix-ui';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { useBackCloses } from '@/hooks/useBackCloses';
import { useReturnFocus } from '@/hooks/useReturnFocus';

export interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  message: string;
  /** Exactly what the action is about, e.g. the date and amount that will be deleted. */
  subject?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel?: () => void;
  tone?: 'danger' | 'default';
  loading?: boolean;
}

/** Asks once before something is lost. The safe choice is focused first. */
export default function ConfirmDialog({
  open,
  onOpenChange,
  title,
  message,
  subject,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
  tone = 'danger',
  loading = false,
}: ConfirmDialogProps) {
  const { t } = useTranslation();
  const returnFocus = useReturnFocus();

  const handleOpenChange = (next: boolean) => {
    if (loading) return;
    if (!next) onCancel?.();
    onOpenChange(next);
  };
  useBackCloses(open, () => {
    if (loading) return false;
    handleOpenChange(false);
  });

  return (
    <AlertDialog.Root open={open} onOpenChange={handleOpenChange}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 z-[60] bg-black/50" />
        <AlertDialog.Content
          onCloseAutoFocus={returnFocus.onCloseAutoFocus}
          onOpenAutoFocus={returnFocus.rememberOpener}
          className="fixed left-1/2 top-1/2 z-[60] max-h-[92dvh] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl bg-background p-6 focus:outline-none"
        >
          <AlertDialog.Title className="text-lg font-bold text-foreground">
            {title}
          </AlertDialog.Title>
          {subject && (
            <div className="mt-4 rounded-xl border border-border bg-card px-4 py-3">{subject}</div>
          )}
          <AlertDialog.Description className="mt-3 text-sm text-muted-foreground">
            {message}
          </AlertDialog.Description>

          <div className="mt-6 grid gap-3">
            <Button
              variant={tone === 'danger' ? 'destructive' : 'default'}
              type="button"
              loading={loading}
              onClick={onConfirm}
            >
              {loading ? t('common.loading') : (confirmLabel ?? t('common.save'))}
            </Button>
            <AlertDialog.Cancel asChild>
              <Button variant="outline" type="button" disabled={loading}>
                {cancelLabel ?? t('common.cancel')}
              </Button>
            </AlertDialog.Cancel>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
