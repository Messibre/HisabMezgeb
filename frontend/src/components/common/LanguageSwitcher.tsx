import { useTranslation } from 'react-i18next';
import { setAppLanguage } from '@/lib/i18n';
import ChoiceGroup from './ChoiceGroup';

const LANGUAGES = [
  { value: 'am', label: 'አማርኛ', lang: 'am' },
  { value: 'ti', label: 'ትግርኛ', lang: 'ti' },
  { value: 'en', label: 'English', lang: 'en' },
] as const;

export interface LanguageSwitcherProps {
  layout?: 'row' | 'wrap' | 'stack';
  className?: string;
}

export default function LanguageSwitcher({
  layout = 'row',
  className = '',
}: LanguageSwitcherProps) {
  const { i18n, t } = useTranslation();
  const current = LANGUAGES.find((l) => i18n.language?.startsWith(l.value))?.value ?? 'en';

  return (
    <ChoiceGroup
      layout={layout}
      ariaLabel={t('settings.language')}
      choices={LANGUAGES}
      value={current}
      onChange={setAppLanguage}
      className={className}
    />
  );
}
