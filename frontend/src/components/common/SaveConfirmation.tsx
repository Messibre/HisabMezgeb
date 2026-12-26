import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { CircleCheck, CircleAlert } from 'lucide-react';
import { useSaveFeedbackStore } from '@/store/saveFeedback.store';
import { formatDate } from '@/lib/date';
import MoneyText from './MoneyText';

/**
 * One message for every save, in the thumb area above the bottom tab bar.
 * It appears only after the server confirmed, repeats what was saved and offers to
 * fix it. A failure stays until dismissed.
 */
export default function SaveConfirmation() {
  const { t } = useTranslation();
  const current = useSaveFeedbackStore((s) => s.current);
  const dismiss = useSaveFeedbackStore((s) => s.dismiss);

  // It covers the lower part of the form, so it leaves as soon as he goes on typing.
  const isDone = current?.status === 'saved';
  useEffect(() => {
    if (!isDone) return;
    document.addEventListener('input', dismiss);
    return () => document.removeEventListener('input', dismiss);
  }, [isDone, dismiss]);

  if (!current) return null;

  const isSaved = current.status === 'saved';
  const kind = t(`save.kinds.${current.kind}`);
  const buttonClass =
    'min-h-12 rounded-full px-4 text-sm font-bold underline-offset-4 hover:underline focus-visible:outline-current';

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--bottom-nav-height)+0.75rem)] z-50 flex justify-center px-3 lg:bottom-6 lg:left-56 xl:left-64">
      <div
        key={current.id}
        role={isSaved ? 'status' : 'alert'}
        data-testid="save-confirmation"
        className={`animate-row-enter pointer-events-auto w-full max-w-md rounded-2xl pb-1 pl-4 pr-2 pt-3 shadow-floating ${
          isSaved ? 'bg-foreground text-background' : 'bg-destructive text-destructive-foreground'
        }`}
      >
        <div className="flex items-start gap-3 pr-2">
          {isSaved ? (
            <CircleCheck className="mt-0.5 h-7 w-7 shrink-0" aria-hidden="true" />
          ) : (
            <CircleAlert className="mt-0.5 h-7 w-7 shrink-0" aria-hidden="true" />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-base font-bold">
              {current.title
                ? current.title
                : current.status === 'saved'
                  ? t(
                      current.action === 'updated'
                        ? 'save.updated'
                        : current.action === 'deleted'
                          ? 'save.deleted'
                          : 'save.saved',
                      { kind }
                    )
                  : t('save.failed', { kind })}
            </p>
            {current.status === 'saved' ? (
              <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
                {current.amount !== undefined && (
                  <MoneyText amount={current.amount} size="lg" className="!text-inherit" />
                )}
                {current.name && <span className="min-w-0 break-words">{current.name}</span>}
                {current.date && <span>{formatDate(current.date)}</span>}
              </p>
            ) : (
              <p className="text-sm">{current.message}</p>
            )}
          </div>
        </div>
        <div className="flex justify-end">
          {current.status === 'saved' && current.onFix && (
            <button
              type="button"
              className={buttonClass}
              onClick={() => {
                current.onFix?.();
                dismiss();
              }}
            >
              {t('common.edit')}
            </button>
          )}
          <button type="button" onClick={dismiss} className={buttonClass}>
            {t('save.dismiss')}
          </button>
        </div>
      </div>
    </div>
  );
}
