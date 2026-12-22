import { useTranslation } from 'react-i18next';
import { CircleAlert } from 'lucide-react';
import type { SaveKind } from '@/store/saveFeedback.store';

/** Inside a sheet the page message is covered, so a failed save is said right above the button. */
export default function SaveError({ kind, message }: { kind: SaveKind; message: string }) {
  const { t } = useTranslation();
  if (!message) return null;
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-lg border-[1.5px] border-destructive bg-card px-4 py-3"
    >
      <CircleAlert className="mt-0.5 h-6 w-6 shrink-0 text-destructive" aria-hidden="true" />
      <div className="min-w-0 text-sm">
        <p className="font-bold text-destructive">
          {t('save.failed', { kind: t(`save.kinds.${kind}`) })}
        </p>
        <p className="text-foreground">{message}</p>
      </div>
    </div>
  );
}
