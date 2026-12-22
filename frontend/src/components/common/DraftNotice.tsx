import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';

/** Says that the text in the form is from before, so an old amount never passes as a new one. */
export default function DraftNotice({ onStartFresh }: { onStartFresh: () => void }) {
  const { t } = useTranslation();
  return (
    <div
      role="status"
      className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-xl border border-border bg-card py-2 pl-4 pr-2"
    >
      <p className="min-w-0 flex-1 basis-44 text-sm text-foreground">{t('draft.restored')}</p>
      <Button type="button" variant="outline" onClick={onStartFresh}>
        {t('draft.startFresh')}
      </Button>
    </div>
  );
}
