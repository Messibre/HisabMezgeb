import { useTranslation } from 'react-i18next';
import { Smartphone, Share } from 'lucide-react';
import { useInstallPrompt, useIsIOSSafariNotInstalled } from '@/hooks/useInstallPrompt';
import { Button } from '@/components/ui/button';

const cardClass = 'rounded-xl border border-border bg-card p-4';

/**
 * Dismissible install banner for Android/Chrome (uses beforeinstallprompt).
 * Hidden when the app is already installed or the user dismissed within 30 days.
 */
export function InstallBanner() {
  const { t } = useTranslation();
  const { showBanner, promptInstall, dismissBanner } = useInstallPrompt();

  if (!showBanner) return null;

  return (
    <section aria-label={t('pwa.installApp')} className={cardClass}>
      <div className="flex items-start gap-3">
        <Smartphone className="mt-0.5 h-6 w-6 shrink-0 text-primary" aria-hidden="true" />
        <p className="text-sm font-medium text-foreground">{t('pwa.installBannerText')}</p>
      </div>
      <div className="mt-3 flex flex-wrap justify-end gap-2">
        <Button variant="ghost" type="button" onClick={dismissBanner}>
          {t('pwa.notNow')}
        </Button>
        <Button variant="secondary" type="button" onClick={() => void promptInstall()}>
          {t('pwa.install')}
        </Button>
      </div>
    </section>
  );
}

/** Install button for the Settings page. Shows when the install prompt is available. */
export function InstallButton() {
  const { t } = useTranslation();
  const { canPrompt, promptInstall } = useInstallPrompt();

  if (!canPrompt) return null;

  return (
    <Button variant="outline" type="button" className="w-full" onClick={() => void promptInstall()}>
      <Smartphone aria-hidden="true" />
      {t('pwa.installApp')}
    </Button>
  );
}

/**
 * iOS Safari "Add to Home Screen" instruction card.
 * Shown only in iOS Safari when the app is NOT already installed.
 */
export function IOSInstallCard() {
  const { t } = useTranslation();
  const showIOSCard = useIsIOSSafariNotInstalled();

  if (!showIOSCard) return null;

  return (
    <section
      aria-label={t('pwa.iosInstallTitle')}
      className={`${cardClass} flex items-start gap-3`}
    >
      <Share className="mt-0.5 h-6 w-6 shrink-0 text-primary" aria-hidden="true" />
      <div className="min-w-0 text-sm">
        <p className="font-semibold text-foreground">{t('pwa.iosInstallTitle')}</p>
        <p className="text-muted-foreground">{t('pwa.iosInstallInstructions')}</p>
      </div>
    </section>
  );
}
