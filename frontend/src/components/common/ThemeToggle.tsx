import { Sun, Moon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/store/theme.store';

export interface ThemeToggleProps {
  className?: string;
}

/** Icon and word: the word names what a tap switches to. */
export default function ThemeToggle({ className = '' }: ThemeToggleProps) {
  const { resolved, setMode } = useTheme();
  const { t } = useTranslation();
  const isDark = resolved === 'dark';
  const Icon = isDark ? Sun : Moon;

  return (
    <button
      type="button"
      onClick={() => setMode(isDark ? 'light' : 'dark')}
      aria-label={t('settings.toggleTheme')}
      aria-pressed={isDark}
      className={`flex min-h-12 items-center gap-2 rounded-full px-3 text-sm font-medium text-on-surface-variant transition-colors hover:bg-muted hover:text-foreground ${className}`}
    >
      <Icon className="h-5 w-5" aria-hidden="true" />
      {t(isDark ? 'settings.themeLight' : 'settings.themeDark')}
    </button>
  );
}
