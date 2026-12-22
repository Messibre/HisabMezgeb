import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import { useAuth } from '@/hooks/useAuth';
import { DRAFT_PREFIX } from '@/hooks/useFormDraft';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { useSubmitGuard } from '@/hooks/useSubmitGuard';
import { useAuthNoticeStore } from '@/pages/auth/authNotice.store';
import { displayPhone } from '@/pages/auth/phone';
import { useAuthStore } from '@/store/auth.store';

/** Something typed but not saved; logging out removes it from the phone. */
function hasUnsavedDraft(): boolean {
  try {
    return Object.keys(sessionStorage).some((key) => key.startsWith(DRAFT_PREFIX));
  } catch {
    return false;
  }
}

export default function LogoutDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useTranslation();
  const { logout } = useAuth();
  const account = useAuthStore((s) => s.account);
  const setNotice = useAuthNoticeStore((s) => s.setNotice);
  const isOnline = useOnlineStatus();
  const { run, busy } = useSubmitGuard();

  // Logging out offline still has to show the login page, so fetch it while there is internet.
  useEffect(() => {
    import('@/pages/auth/LoginPage').catch(() => {});
  }, []);

  const message = [
    t('settings.logoutMessage'),
    open && hasUnsavedDraft() && t('settings.logoutDrafts'),
    !isOnline && t('settings.logoutOffline'),
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      tone="default"
      title={t('settings.logoutTitle')}
      subject={
        account && (
          <>
            <p className="text-sm text-muted-foreground">{t('settings.logoutPhone')}</p>
            <p className="money-figures text-lg font-semibold text-foreground">
              {displayPhone(account.phoneNumber)}
            </p>
          </>
        )
      }
      message={message}
      confirmLabel={t('auth.logOut')}
      cancelLabel={t('settings.logoutStay')}
      loading={busy}
      onConfirm={() =>
        void run(async () => {
          setNotice(isOnline ? 'loggedOut' : 'loggedOutOffline');
          await logout();
        })
      }
    />
  );
}
