import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/store/auth.store';
import { ROUTES } from '@/constants';
import BrandMark from '@/components/common/BrandMark';
import { Button } from '@/components/ui/button';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';

export interface NotFoundPageProps {
  /** True inside the logged-in frame, which already has its own <main> and navigation. */
  insideLayout?: boolean;
}

export default function NotFoundPage({ insideLayout = false }: NotFoundPageProps) {
  const { t } = useTranslation();
  useDocumentMeta({ titleKey: 'notFound.documentTitle', noindex: true });
  const isAuthenticated = useAuthStore((s) => s.status === 'authenticated');
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const RootTag = insideLayout ? 'div' : 'main';

  return (
    <RootTag
      id={insideLayout ? undefined : 'main'}
      tabIndex={insideLayout ? undefined : -1}
      className={`${
        insideLayout ? 'min-h-[70vh]' : 'min-h-screen'
      } flex flex-col items-center justify-center bg-background px-4 py-8 focus:outline-none`}
    >
      {!insideLayout && <BrandMark className="mb-6" />}
      <div className="w-full max-w-md rounded-2xl border border-border bg-card px-6 py-8 text-center">
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="text-xl font-bold text-foreground outline-none"
        >
          {t('notFound.heading')}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{t('notFound.message')}</p>
        {isAuthenticated && (
          <p className="mt-2 text-sm text-muted-foreground">{t('notFound.recordsSafe')}</p>
        )}
        <Button asChild size="lg" className="mt-6 w-full">
          <Link to={isAuthenticated ? ROUTES.HOME : ROUTES.LOGIN}>
            {isAuthenticated ? t('notFound.goHome') : t('notFound.goLogin')}
          </Link>
        </Button>
      </div>
    </RootTag>
  );
}
