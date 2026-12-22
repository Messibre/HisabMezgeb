import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyRound, LogOut } from 'lucide-react';
import AppHeader from '@/components/common/AppHeader';
import ChoiceGroup from '@/components/common/ChoiceGroup';
import { InstallButton } from '@/components/common/InstallPrompts';
import LanguageSwitcher from '@/components/common/LanguageSwitcher';
import { Button } from '@/components/ui/button';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { formatDate, todayYmdLocal, type CalendarSystem } from '@/lib/calendar';
import { displayPhone } from '@/pages/auth/phone';
import { useAuthStore } from '@/store/auth.store';
import { useCalendar, useCalendarStore } from '@/store/calendar.store';
import { useTheme } from '@/store/theme.store';
import ChangePasswordSheet from './components/ChangePasswordSheet';
import LogoutDialog from './components/LogoutDialog';

const CALENDAR_ROW = 'settings-calendar';

/** One ruled row: what the setting is in words, then the choice. Side by side on a PC. */
function SettingRow({
  id,
  title,
  hint,
  children,
}: {
  id?: string;
  title: string;
  hint: string;
  children: ReactNode;
}) {
  return (
    <div
      id={id}
      className="px-4 py-5 lg:px-6 xl:grid xl:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] xl:gap-8"
    >
      <div className="mb-3 xl:mb-0">
        <h3 className="text-base font-semibold text-foreground">{title}</h3>
        <p className="text-sm text-muted-foreground">{hint}</p>
      </div>
      {children}
    </div>
  );
}

export default function SettingsPage() {
  const { t, i18n } = useTranslation();
  useDocumentMeta({ titleKey: 'pages.settings', noindex: true });
  const account = useAuthStore((s) => s.account);
  const { mode, setMode } = useTheme();
  const calendar = useCalendar();
  const setCalendar = useCalendarStore((s) => s.setCalendar);
  const [changingPassword, setChangingPassword] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const today = todayYmdLocal();
  const example = (system: CalendarSystem) =>
    t('settings.calendarExample', { date: formatDate(today, i18n.language, system) });

  const chooseCalendar = (next: CalendarSystem) => {
    setCalendar(next);
    // The layout builds the page again so every date changes; the keyboard stays where it was.
    requestAnimationFrame(() =>
      document
        .querySelector<HTMLElement>(`#${CALENDAR_ROW} [aria-checked="true"]`)
        ?.focus({ preventScroll: true })
    );
  };

  return (
    <>
      <AppHeader title={t('pages.settings')} />

      <div className="mx-auto grid max-w-xl grid-cols-[minmax(0,1fr)] gap-6 px-4 pt-2 lg:mx-0 lg:max-w-6xl lg:grid-cols-[minmax(0,21rem)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-10 lg:px-8">
        <section aria-labelledby="settings-account">
          <h2 id="settings-account" className="mb-3 text-lg font-bold text-foreground">
            {t('settings.accountTitle')}
          </h2>
          <div className="divide-y divide-border rounded-xl border border-border bg-card">
            <dl className="divide-y divide-border">
              {account?.shopName && (
                <div className="px-4 py-3.5">
                  <dt className="text-sm text-muted-foreground">{t('settings.shopName')}</dt>
                  <dd className="text-lg font-semibold text-foreground">{account.shopName}</dd>
                </div>
              )}
              {account && (
                <div className="px-4 py-3.5">
                  <dt className="text-sm text-muted-foreground">{t('auth.phoneNumberLabel')}</dt>
                  <dd className="money-figures text-lg font-semibold text-foreground">
                    {displayPhone(account.phoneNumber)}
                  </dd>
                </div>
              )}
            </dl>
            <div className="p-3">
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => setChangingPassword(true)}
              >
                <KeyRound aria-hidden="true" />
                {t('settings.changePassword')}
              </Button>
            </div>
          </div>
        </section>

        <section aria-labelledby="settings-display" className="lg:row-span-2">
          <h2 id="settings-display" className="text-lg font-bold text-foreground">
            {t('settings.displayTitle')}
          </h2>
          <p className="mb-3 text-sm text-muted-foreground">{t('settings.appliesAtOnce')}</p>
          <div className="divide-y divide-border rounded-xl border border-border bg-card">
            <SettingRow title={t('settings.language')} hint={t('settings.languageHelper')}>
              <LanguageSwitcher />
            </SettingRow>

            <SettingRow title={t('settings.theme')} hint={t('settings.themeHelper')}>
              <ChoiceGroup
                ariaLabel={t('settings.theme')}
                value={mode}
                onChange={setMode}
                choices={[
                  { value: 'light', label: t('settings.themeLight') },
                  { value: 'dark', label: t('settings.themeDark') },
                  { value: 'system', label: t('settings.themeSystem') },
                ]}
              />
            </SettingRow>

            <SettingRow
              id={CALENDAR_ROW}
              title={t('settings.calendar')}
              hint={t('settings.calendarHelper')}
            >
              <ChoiceGroup
                layout="stack"
                ariaLabel={t('settings.calendar')}
                value={calendar}
                onChange={chooseCalendar}
                choices={[
                  {
                    value: 'ethiopian',
                    label: t('settings.calendarEthiopian'),
                    hint: example('ethiopian'),
                  },
                  {
                    value: 'gregorian',
                    label: t('settings.calendarGregorian'),
                    hint: example('gregorian'),
                  },
                ]}
              />
            </SettingRow>
          </div>
        </section>

        <div className="space-y-4">
          {/* Shows only when this phone can install the app. */}
          <InstallButton />
          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={() => setLoggingOut(true)}
          >
            <LogOut aria-hidden="true" />
            {t('auth.logOut')}
          </Button>
        </div>
      </div>

      {changingPassword && <ChangePasswordSheet onClose={() => setChangingPassword(false)} />}
      <LogoutDialog open={loggingOut} onOpenChange={setLoggingOut} />
    </>
  );
}
