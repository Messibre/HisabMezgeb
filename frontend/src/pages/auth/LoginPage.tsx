import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CircleCheck, Info } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { useSubmitGuard } from '@/hooks/useSubmitGuard';
import { useUnsavedInput } from '@/hooks/useUnsavedInput';
import FormField from '@/components/common/FormField';
import TextInput from '@/components/common/TextInput';
import { isValidPhone } from '@/lib/validation';
import { getAuthErrorMessage } from '@/lib/authErrors';
import { ROUTES } from '@/constants';
import { useAuthNoticeStore } from './authNotice.store';
import FormAlert from './components/FormAlert';
import OtherWay from './components/OtherWay';
import { PasswordField, ShowPasswordCheckbox } from './components/PasswordField';
import SubmitButton from './components/SubmitButton';

// Messages are translation keys, so an error follows the language switch.
const loginSchema = z.object({
  phoneNumber: z
    .string()
    .min(1, 'auth.errorPhoneEmpty')
    .refine((v) => !v || isValidPhone(v), 'auth.errorPhoneRequired'),
  password: z.string().min(1, 'auth.errorPasswordRequired'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const { t } = useTranslation();
  useDocumentMeta({ titleKey: 'auth.loginTitle' });
  const { login } = useAuth();
  const { run, busy } = useSubmitGuard();
  const location = useLocation();
  const notice = useAuthNoticeStore((s) => s.notice);
  const [formError, setFormError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    setError,
    setFocus,
    formState: { errors, isDirty },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      phoneNumber: (location.state as { phoneNumber?: string } | null)?.phoneNumber ?? '',
      password: '',
    },
  });
  const phoneNumber = useWatch({ control, name: 'phoneNumber' });
  useUnsavedInput(isDirty);

  const onSubmit = (data: LoginFormValues) =>
    run(async () => {
      setFormError(null);
      try {
        await login({ phoneNumber: data.phoneNumber.trim(), password: data.password });
      } catch (err: unknown) {
        // The phone number stays; only the password has to be typed again.
        setValue('password', '');
        setFocus('password');
        const message = getAuthErrorMessage(err, 'login');
        if (message === 'auth.errorLoginFailed') setError('password', { message });
        else setFormError(message);
      }
    });

  const NoticeIcon = notice === 'expired' ? Info : CircleCheck;

  return (
    <>
      <h1 className="text-xl font-bold text-foreground lg:text-2xl">{t('auth.loginTitle')}</h1>

      {notice && (
        <div
          role="status"
          className="mt-4 flex items-start gap-3 rounded-xl border border-border bg-card px-4 py-3"
        >
          <NoticeIcon className="mt-0.5 h-6 w-6 shrink-0 text-primary" aria-hidden="true" />
          <p className="min-w-0 text-sm text-foreground">{t(`auth.notice.${notice}`)}</p>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-5 space-y-5">
        <FormField
          htmlFor="login-phone"
          label={t('auth.phoneNumberLabel')}
          helperText={t('auth.phoneExample')}
          error={errors.phoneNumber?.message && t(errors.phoneNumber.message)}
        >
          <TextInput
            id="login-phone"
            type="tel"
            inputMode="tel"
            autoComplete="username"
            aria-describedby={errors.phoneNumber ? 'login-phone-error' : 'login-phone-helper'}
            hasError={Boolean(errors.phoneNumber)}
            {...register('phoneNumber')}
          />
        </FormField>

        <div className="space-y-1">
          <PasswordField
            id="login-password"
            label={t('auth.passwordLabel')}
            autoComplete="current-password"
            visible={showPassword}
            error={errors.password?.message && t(errors.password.message)}
            {...register('password')}
          />
          <ShowPasswordCheckbox checked={showPassword} onChange={setShowPassword} />
        </div>

        <FormAlert message={formError && t(formError)} />

        <SubmitButton
          busy={busy}
          busyLabel={t('auth.loginButtonLoading')}
          offlineText={t('auth.loginOffline')}
        >
          {t('auth.loginButton')}
        </SubmitButton>
      </form>

      <p className="mt-4 text-sm text-muted-foreground">{t('auth.forgotHint')}</p>

      <OtherWay
        question={t('auth.noAccountPrompt')}
        label={t('auth.registerLink')}
        to={ROUTES.REGISTER}
        phoneNumber={phoneNumber}
      />
    </>
  );
}
