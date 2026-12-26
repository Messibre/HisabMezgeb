import { useEffect, useRef, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';

interface ConfirmStepProps {
  /** Exactly what will be deleted. */
  subject: ReactNode;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading: boolean;
}

/**
 * The question before deleting, inside the sheet that is already open. The sheet shows the
 * question as its title. A second window on top of the first would hide what this is about.
 */
export default function ConfirmStep({
  subject,
  message,
  confirmLabel,
  onConfirm,
  onCancel,
  loading,
}: ConfirmStepProps) {
  const { t } = useTranslation();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  // The safe choice is focused first. The form before was scrolled down to its Delete button,
  // so the sheet goes back up to what will be deleted.
  useEffect(() => {
    cancelRef.current?.focus({ preventScroll: true });
    topRef.current?.scrollIntoView?.({ block: 'start' });
  }, []);

  return (
    <div ref={topRef}>
      {subject}
      <p id="confirm-step-message" className="mt-3 text-sm text-muted-foreground">
        {message}
      </p>
      <div className="mt-6 grid gap-3">
        <Button variant="destructive" size="lg" type="button" loading={loading} onClick={onConfirm}>
          {loading ? t('common.loading') : confirmLabel}
        </Button>
        <Button
          ref={cancelRef}
          variant="outline"
          size="lg"
          type="button"
          disabled={loading}
          aria-describedby="confirm-step-message"
          onClick={onCancel}
        >
          {t('common.cancel')}
        </Button>
      </div>
    </div>
  );
}
