import { useTranslation } from 'react-i18next';
import BrandMark from '@/components/common/BrandMark';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants';
import { LANDING_PATHS } from '@/site/paths';

export interface StaticNotFoundPageProps {
  others: { lang: 'ti' | 'en'; heading: string; start: string }[];
}

/** 404.html. The language of the visitor is unknown, so Amharic comes first and the others follow. */
export default function StaticNotFoundPage({ others }: StaticNotFoundPageProps) {
  const { t } = useTranslation();
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-6">
      <BrandMark />
      <h1 className="mt-12 text-3xl font-bold">{t('notFound.heading')}</h1>
      <p className="mt-3 text-lg text-muted-foreground">{t('notFound.message')}</p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Button asChild size="lg">
          <a href={LANDING_PATHS.am}>{t('landing.notFound.start')}</a>
        </Button>
        <Button asChild size="lg" variant="outline">
          <a href={ROUTES.HOME}>{t('landing.notFound.book')}</a>
        </Button>
      </div>
      <ul className="mt-10 divide-y divide-border border-y border-border">
        {others.map(({ lang, heading, start }) => (
          <li
            key={lang}
            lang={lang}
            className="flex flex-wrap items-center justify-between gap-x-4 py-2 text-base"
          >
            <span>{heading}</span>
            <a
              href={LANDING_PATHS[lang]}
              className="flex min-h-12 items-center font-semibold text-primary underline underline-offset-4"
            >
              {start}
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
