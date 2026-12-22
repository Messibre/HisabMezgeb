import { forwardRef } from 'react';
import { useTranslation } from 'react-i18next';
import FormField from '@/components/common/FormField';
import TextInput, { type TextInputProps } from '@/components/common/TextInput';

interface PasswordFieldProps extends Omit<TextInputProps, 'type' | 'hasError'> {
  id: string;
  label: string;
  helperText?: string;
  error?: string;
  visible: boolean;
}

/** Pair with ShowPasswordCheckbox, which can serve more than one field. */
export const PasswordField = forwardRef<HTMLInputElement, PasswordFieldProps>(
  ({ id, label, helperText, error, visible, ...props }, ref) => (
    <FormField htmlFor={id} label={label} helperText={helperText} error={error}>
      <TextInput
        ref={ref}
        id={id}
        type={visible ? 'text' : 'password'}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        hasError={Boolean(error)}
        aria-describedby={error ? `${id}-error` : helperText ? `${id}-helper` : undefined}
        {...props}
      />
    </FormField>
  )
);

PasswordField.displayName = 'PasswordField';

export function ShowPasswordCheckbox({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  const { t } = useTranslation();
  return (
    <label className="flex min-h-12 w-fit cursor-pointer items-center gap-3 pr-3 text-sm text-foreground">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-6 w-6 shrink-0 accent-primary"
      />
      {t('auth.showPassword')}
    </label>
  );
}
