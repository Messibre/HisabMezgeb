import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import BottomSheet from '@/components/common/BottomSheet';
import { useAuth } from '@/hooks/useAuth';
import { useChangePassword } from '@/hooks/useChangePassword';
import { useSubmitGuard } from '@/hooks/useSubmitGuard';
import { useUnsavedInput } from '@/hooks/useUnsavedInput';
import { getAuthErrorMessage } from '@/lib/authErrors';
import { useAuthNoticeStore } from '@/pages/auth/authNotice.store';
import FormAlert from '@/pages/auth/components/FormAlert';
import { PasswordField, ShowPasswordCheckbox } from '@/pages/auth/components/PasswordField';
import SubmitButton from '@/pages/auth/components/SubmitButton';

const schema = z.object({
  currentPassword: z.string().min(1, 'settings.errorCurrentEmpty'),
  newPassword: z.string().min(8, 'auth.errorPasswordMin'),
});

type Values = z.infer<typeof schema>;

/**
 * The server ends every session when the password changes, so a success leads to the
 * login page, which says that the new password is needed.
 */
export default function ChangePasswordSheet({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation();
  const { account, logout } = useAuth();
  const { mutateAsync } = useChangePassword();
  const setNotice = useAuthNoticeStore((s) => s.setNotice);
  const { run, busy } = useSubmitGuard();
  const [visible, setVisible] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { currentPassword: '', newPassword: '' },
  });
  useUnsavedInput(isDirty);

  const onSubmit = (values: Values) =>
    run(async () => {
      setFormError(null);
      try {
        await mutateAsync(values);
      } catch (err: unknown) {
        const message = getAuthErrorMessage(err, 'login');
        if (message === 'auth.errorLoginFailed') {
          setError(
            'currentPassword',
            { message: 'settings.errorCurrentWrong' },
            { shouldFocus: true }
          );
        } else {
          // Without an answer nobody knows whether the server changed it.
          setFormError(message === 'auth.errorNetwork' ? 'settings.passwordUnsure' : message);
        }
        return;
      }
      setNotice('passwordChanged');
      await logout();
    });

  return (
    <BottomSheet
      open
      onOpenChange={(open) => !open && !busy && onClose()}
      title={t('settings.changePassword')}
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <p className="text-sm text-muted-foreground">{t('settings.changePasswordHint')}</p>
        {/* Tells a password manager whose password this is. */}
        <input
          type="text"
          autoComplete="username"
          value={account?.phoneNumber ?? ''}
          readOnly
          hidden
        />
        <PasswordField
          id="current-password"
          label={t('settings.currentPassword')}
          autoComplete="current-password"
          visible={visible}
          error={errors.currentPassword?.message && t(errors.currentPassword.message)}
          {...register('currentPassword')}
        />
        <div className="space-y-1">
          <PasswordField
            id="new-password"
            label={t('settings.newPassword')}
            helperText={t('auth.passwordHelper')}
            autoComplete="new-password"
            visible={visible}
            error={errors.newPassword?.message && t(errors.newPassword.message)}
            {...register('newPassword')}
          />
          <ShowPasswordCheckbox checked={visible} onChange={setVisible} />
        </div>

        <FormAlert message={formError && t(formError)} />

        <SubmitButton
          busy={busy}
          busyLabel={t('settings.changingPassword')}
          offlineText={t('settings.passwordOffline')}
        >
          {t('settings.changePassword')}
        </SubmitButton>
      </form>
    </BottomSheet>
  );
}
