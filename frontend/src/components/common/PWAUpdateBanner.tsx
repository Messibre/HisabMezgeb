import { useTranslation } from 'react-i18next';
import { usePWAUpdate } from '@/hooks/usePWAUpdate';
import { Button } from '@/components/ui/button';

/**
 * Small banner shown when a new service worker version is waiting.
 * - Only appears when updateReady is true (needRefresh && !isDirty).
 * - Never auto-reloads; user must tap "Update".
 * - Also shows a one-time "Ready to work offline" message on first install.
 */
export function PWAUpdateBanner() {
  const { t } = useTranslation();
  const { offlineReady, updateReady, applyUpdate, dismissOfflineReady } = usePWAUpdate();

  if (!offlineReady && !updateReady) return null;

  return (
    <div
      role="alert"
      className="fixed inset-x-3 bottom-[calc(var(--bottom-nav-height)+0.75rem)] z-40 mx-auto flex max-w-md flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-2xl border border-border bg-card py-2 pl-4 pr-2 shadow-floating lg:bottom-6"
    >
      <p className="min-w-0 flex-1 basis-40 text-sm font-medium text-foreground">
        {updateReady ? t('pwa.updateAvailable') : t('pwa.offlineReady')}
      </p>
      {updateReady ? (
        <Button type="button" onClick={applyUpdate}>
          {t('pwa.update')}
        </Button>
      ) : (
        <Button variant="secondary" type="button" onClick={dismissOfflineReady}>
          {t('pwa.dismiss')}
        </Button>
      )}
    </div>
  );
}
