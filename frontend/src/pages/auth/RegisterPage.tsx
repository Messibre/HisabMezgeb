import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/hooks/useAuth';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { useSubmitGuard } from '@/hooks/useSubmitGuard';
import { useUnsavedInput } from '@/hooks/useUnsavedInput';
import { Button } from '@/components/ui/button';
import FormField from '@/components/common/FormField';
import TextInput from '@/components/common/TextInput';
import { getAuthErrorMessage } from '@/lib/authErrors';
import { ROUTES } from '@/constants';
import FormAlert from './components/FormAlert';
import OtherWay from './components/OtherWay';
import { PasswordField, ShowPasswordCheckbox } from './components/PasswordField';
import SubmitButton from './components/SubmitButton';
import { isCompletePhone } from './phone';

const ALREADY_REGISTERED = 'auth.errorRegisterFailed';

// Messages are translation keys, so an error follows the language switch.
const registerSchema = z.object({
  phoneNumber: z
    .string()
    .min(1, 'auth.errorPhoneEmpty')
    .refine((v) => !v || isCompletePhone(v), 'auth.errorPhoneRequired'),
  password: z.string().min(8, 'auth.errorPasswordMin'),
  shopName: z.string().optional(),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const { t } = useTranslation();
  useDocumentMeta({ titleKey: 'auth.registerTitle', noindex: false });
  const { register: registerAccount } = useAuth();
  const { run, busy } = useSubmitGuard();
  const location = useLocation();
  const [formError, setFormError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    setError,
    formState: { errors, isDirty },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      phoneNumber: (location.state as { phoneNumber?: string } | null)?.phoneNumber ?? '',
      password: '',
      shopName: '',
    },
  });
  const phoneNumber = useWatch({ control, name: 'phoneNumber' });
  useUnsavedInput(isDirty);

  const onSubmit = (data: RegisterFormValues) =>
    run(async () => {
      setFormError(null);
      const shopName = data.shopName?.trim();
      try {
        await registerAccount({
          phoneNumber: data.phoneNumber.trim(),
          password: data.password,
          ...(shopName ? { shopName } : {}),
        });
      } catch (err: unknown) {
        const message = getAuthErrorMessage(err, 'register');
        if (message === ALREADY_REGISTERED) {
          setError('phoneNumber', { message }, { shouldFocus: true });
        } else {
          setFormError(message);
        }
      }
    });

  return (
    <>
      <h1 className="text-xl font-bold text-foreground lg:text-2xl">{t('auth.registerTitle')}</h1>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-5 space-y-5">
        <div className="space-y-3">
          <FormField
            htmlFor="register-phone"
            label={t('auth.phoneNumberLabel')}
            helperText={t('auth.phoneExample')}
            error={errors.phoneNumber?.message && t(errors.phoneNumber.message)}
          >
            <TextInput
              id="register-phone"
              type="tel"
              inputMode="tel"
              autoComplete="username"
              aria-describedby={
                errors.phoneNumber ? 'register-phone-error' : 'register-phone-helper'
              }
              hasError={Boolean(errors.phoneNumber)}
              {...register('phoneNumber')}
            />
          </FormField>
          {errors.phoneNumber?.message === ALREADY_REGISTERED && (
            <Button asChild variant="secondary" className="w-full">
              <Link to={ROUTES.LOGIN} state={{ phoneNumber }}>
                {t('auth.loginWithThisNumber')}
              </Link>
            </Button>
          )}
        </div>

        <div className="space-y-1">
          <PasswordField
            id="register-password"
            label={t('auth.passwordLabel')}
            helperText={t('auth.passwordHelper')}
            autoComplete="new-password"
            visible={showPassword}
            error={errors.password?.message && t(errors.password.message)}
            {...register('password')}
          />
          <ShowPasswordCheckbox checked={showPassword} onChange={setShowPassword} />
        </div>

        <FormField
          htmlFor="register-shop"
          label={t('auth.shopNameLabel')}
          helperText={t('auth.shopNameHelper')}
          optional
        >
          <TextInput
            id="register-shop"
            type="text"
            autoComplete="organization"
            aria-describedby="register-shop-helper"
            {...register('shopName')}
          />
        </FormField>

        <FormAlert message={formError && t(formError)} />

        <SubmitButton
          busy={busy}
          busyLabel={t('auth.registerButtonLoading')}
          offlineText={t('auth.registerOffline')}
        >
          {t('auth.registerButton')}
        </SubmitButton>
      </form>

      <OtherWay
        question={t('auth.haveAccountPrompt')}
        label={t('auth.loginLink')}
        to={ROUTES.LOGIN}
        phoneNumber={phoneNumber}
      />
    </>
  );
}
