import React, { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { OfflineBanner } from './OfflineBanner';
import BrandMark from './BrandMark';

export interface AppHeaderProps {
  title?: string;
  headingTag?: 'h1' | 'h2' | 'span';
  onBack?: () => void;
  /** Where Back leads, in words. Defaults to "Back". */
  backLabel?: string;
  rightAction?: React.ReactNode;
  className?: string;
}

/** Page title on the left, large. Back appears only where there is somewhere to go back to. */
export default function AppHeader({
  title,
  headingTag = 'h1',
  onBack,
  backLabel,
  rightAction,
  className = '',
}: AppHeaderProps) {
  const { t } = useTranslation();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 4);
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const TitleTag = headingTag;

  return (
    <div className="sticky top-0 z-40 w-full bg-background">
      <header
        className={`border-b transition-colors duration-150 ${
          isScrolled ? 'border-border' : 'border-transparent'
        } ${className}`}
      >
        <div className="mx-auto flex min-h-[var(--header-height,64px)] w-full max-w-xl items-center gap-2 px-4 py-2 lg:max-w-none lg:px-8">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="-ml-2 flex min-h-12 shrink-0 items-center gap-1.5 rounded-full pl-2 pr-3 text-sm font-semibold text-primary transition-colors hover:bg-muted"
            >
              <ArrowLeft className="h-6 w-6" aria-hidden="true" />
              {backLabel ?? t('common.back')}
            </button>
          )}

          <div className="min-w-0 flex-1">
            {title ? (
              <TitleTag
                className={`block font-bold text-foreground ${onBack ? 'truncate text-base' : 'text-xl'}`}
              >
                {title}
              </TitleTag>
            ) : (
              <BrandMark />
            )}
          </div>

          {rightAction}
        </div>
      </header>
      <OfflineBanner />
    </div>
  );
}
