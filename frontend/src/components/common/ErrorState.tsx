import { useTranslation } from 'react-i18next';
import { CircleAlert, RotateCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface ErrorStateProps {
  /** What happened and what to do next. */
  message: string;
  requestId?: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

export default function ErrorState({
  message,
  requestId,
  onRetry,
  retryLabel,
  className = '',
}: ErrorStateProps) {
  const { t } = useTranslation();

  return (
    <div
      role="alert"
      className={`flex flex-col items-center rounded-xl border border-border bg-card px-6 py-8 text-center ${className}`}
    >
      <CircleAlert className="mb-3 h-7 w-7 text-money-out" aria-hidden="true" />
      <p className="max-w-sm text-base font-medium text-foreground">{message}</p>
      {requestId && (
        <p className="mt-2 select-all break-all text-xs text-muted-foreground">
          {t('errors.reference')}: {requestId}
        </p>
      )}
      {onRetry && (
        <Button variant="outline" type="button" onClick={onRetry} className="mt-5">
          <RotateCw aria-hidden="true" />
          {retryLabel || t('common.tryAgain')}
        </Button>
      )}
    </div>
  );
}
