import type { TFunction } from 'i18next';
import { CircleAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toUserError } from '@/lib/errors';

interface CrashScreenProps {
  error: unknown;
  t: TFunction;
  onRetry: () => void;
  onHome: () => void;
}

/** A page broke. Says his records are safe and gives two ways on. */
export default function CrashScreen({ error, t, onRetry, onHome }: CrashScreenProps) {
  const { titleKey, messageKey, requestId } = toUserError(error);
  const isKnown =
    messageKey !== 'errors.unknown.message' && messageKey !== 'errors.unhandled.message';
  const title = t(isKnown ? titleKey : 'errorBoundary.title');
  const message = t(isKnown ? messageKey : 'errorBoundary.message');

  return (
    <div
      role="alert"
      className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-6 py-12 text-center"
    >
      <CircleAlert className="mb-4 h-10 w-10 text-money-out" aria-hidden="true" />
      <h1 className="text-xl font-bold text-foreground">{title}</h1>
      <p className="mt-2 text-base text-muted-foreground">{message}</p>
      {requestId && (
        <p className="mt-2 select-all break-all text-xs text-muted-foreground">
          {t('errors.reference')}: {requestId}
        </p>
      )}
      <div className="mt-8 grid w-full gap-3">
        <Button size="lg" onClick={onRetry}>
          {t('common.tryAgain')}
        </Button>
        <Button variant="outline" onClick={onHome}>
          {t('errorBoundary.goHome')}
        </Button>
      </div>
    </div>
  );
}
