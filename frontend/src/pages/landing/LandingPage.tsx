import type { CSSProperties, ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import BrandMark from '@/components/common/BrandMark';
import { LedgerList, LedgerRow } from '@/components/common/LedgerList';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants';
import { defaultCalendarFor, formatDate } from '@/lib/calendar';
import type { AppLanguage } from '@/lib/language';
import { LANDING_PATHS } from '@/site/paths';

/**
 * Plain HTML made at build time: no state, no effects, no event handlers. The rows
 * are the app's own ledger rows with invented figures.
 */

const LANGUAGE_NAMES: [AppLanguage, string][] = [
  ['am', 'አማርኛ'],
  ['ti', 'ትግርኛ'],
  ['en', 'English'],
];

const DEMO_DAY = '2026-11-14';

const lineNumber = (line: number) => ({ '--line': line }) as CSSProperties;

function LanguageLinks({ current }: { current: string }) {
  const { t } = useTranslation();
  return (
    <nav
      aria-label={t('landing.language')}
      className="order-last -mx-3 flex w-full flex-wrap lg:order-none lg:mx-0 lg:ml-auto lg:w-auto"
    >
      {LANGUAGE_NAMES.map(([lang, name]) => (
        <a
          key={lang}
          href={LANDING_PATHS[lang]}
          lang={lang}
          hrefLang={lang}
          data-lang={lang}
          aria-current={lang === current ? 'page' : undefined}
          className="flex min-h-12 items-center rounded-full px-3 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground aria-[current=page]:font-bold aria-[current=page]:text-foreground aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8"
        >
          {name}
        </a>
      ))}
    </nav>
  );
}

function StartButton({ language }: { language?: string }) {
  const { t } = useTranslation();
  return (
    <div>
      <Button asChild size="lg" className="w-full text-lg sm:w-auto sm:min-w-64">
        <a href={ROUTES.REGISTER} data-lang={language}>
          {t('landing.start')}
        </a>
      </Button>
      <p className="mt-2 text-sm text-muted-foreground">{t('landing.startNote')}</p>
    </div>
  );
}

function PaperLine({ line, label, amount }: { line: number; label: string; amount: string }) {
  return (
    <div className="border-b border-(--paper-line) py-2 pl-3 pr-4">
      <div
        className="paper-line flex items-baseline justify-between gap-3 italic"
        style={lineNumber(line)}
      >
        <span>{label}</span>
        <span className="money-figures">{amount}</span>
      </div>
    </div>
  );
}

/** Paper on one side, the same three lines in the app on the other. */
function PaperToPhone() {
  const { t, i18n } = useTranslation();
  const caption = 'mb-2 text-sm font-semibold text-muted-foreground';
  return (
    <figure className="w-full max-w-md sm:max-w-3xl lg:max-w-none">
      <div className="grid gap-5 sm:max-lg:grid-cols-[1fr_1.25fr] xl:grid-cols-[1fr_1.25fr]">
        <div aria-hidden="true" className="flex flex-col">
          <p className={caption}>{t('landing.demo.paper')}</p>
          <div className="flex grow -rotate-1 overflow-hidden rounded-sm border border-(--paper-line) bg-(--paper) pl-4 text-(--ink)">
            <div className="grow border-l-2 border-(--paper-margin) pb-5 pt-2">
              <PaperLine line={0} label={t('landing.demo.sales')} amount="4,250" />
              <PaperLine line={1} label={t('landing.demo.bought')} amount="1,800" />
              <PaperLine line={2} label={t('landing.demo.credit')} amount="350" />
              {[3, 4, 5, 6].map((line) => (
                <div
                  key={line}
                  className="hidden h-11 border-b border-(--paper-line) sm:max-lg:block xl:block"
                />
              ))}
            </div>
          </div>
        </div>
        <div>
          <p className={caption}>{t('landing.demo.phone')}</p>
          <div className="rounded-[1.75rem] border-[6px] border-surface-container-highest bg-background p-3 pb-5">
            <p className="px-1 pb-2 text-sm font-semibold">
              {formatDate(DEMO_DAY, i18n.language, defaultCalendarFor(i18n.language))}
            </p>
            <LedgerList className="overflow-visible!">
              <div className="app-line" style={lineNumber(0)}>
                <LedgerRow label={t('common.income')} amount={4250} tone="in" />
              </div>
              <div className="app-line" style={lineNumber(1)}>
                <LedgerRow label={t('categories.costOfGoods')} amount={1800} tone="out" />
              </div>
            </LedgerList>
            <p className="px-1 pb-2 pt-4 text-sm font-semibold">{t('landing.demo.debts')}</p>
            <LedgerList className="overflow-visible!">
              <div className="app-line" style={lineNumber(2)}>
                <LedgerRow
                  label={t('landing.demo.name1')}
                  hint={t('landing.demo.items1')}
                  amount={350}
                  tone="owed"
                />
              </div>
            </LedgerList>
          </div>
        </div>
      </div>
      <figcaption className="mt-3 text-sm text-muted-foreground">
        {t('landing.demo.note')}
      </figcaption>
    </figure>
  );
}

function Explained({
  id,
  title,
  text,
  sampleFirst = false,
  children,
}: {
  id: string;
  title: string;
  text: string;
  sampleFirst?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="grid items-center gap-5 border-t border-border py-10 lg:grid-cols-2 lg:gap-16 lg:py-16"
    >
      <div className={sampleFirst ? 'lg:order-last' : undefined}>
        <h2 id={id} className="text-2xl font-bold lg:text-3xl">
          {title}
        </h2>
        <p className="mt-3 max-w-[42ch] text-lg text-muted-foreground">{text}</p>
      </div>
      {children}
    </section>
  );
}

export default function LandingPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language as AppLanguage;
  // On "/" an earlier choice or the language of the phone still decides how the app opens.
  const appLanguage = lang === 'am' ? undefined : lang;
  const wrap = 'mx-auto w-full max-w-6xl px-4 lg:px-8';

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-primary focus:px-5 focus:py-3 focus:text-primary-foreground"
      >
        {t('landing.skip')}
      </a>

      <header
        className={`${wrap} flex flex-wrap items-center justify-between gap-x-3 pt-3 lg:gap-x-6 lg:pt-5`}
      >
        <BrandMark />
        <LanguageLinks current={lang} />
        <Button asChild variant="outline">
          <a href={ROUTES.LOGIN} data-lang={appLanguage}>
            {t('landing.login')}
          </a>
        </Button>
      </header>

      <main id="main" className={`${wrap} overflow-x-clip`}>
        <div className="grid gap-10 pb-12 pt-6 lg:grid-cols-[1fr_1.05fr] lg:items-center lg:gap-14 lg:pb-20 lg:pt-14">
          <div className="min-w-0">
            {/* The limit only matters at very large text sizes, where one long word fills the phone. */}
            <h1 className="text-3xl font-bold max-sm:text-[min(2.25rem,15vw)] lg:text-4xl xl:text-5xl">
              {t('landing.hero.title')}
            </h1>
            <p className="mb-6 mt-4 max-w-[38ch] text-lg text-muted-foreground">
              {t('landing.hero.text')}
            </p>
            <StartButton language={appLanguage} />
          </div>
          <PaperToPhone />
        </div>

        <Explained id="debts" title={t('landing.debts.title')} text={t('landing.debts.text')}>
          <LedgerList>
            <LedgerRow label={t('money.owedToYou')} amount={1550} tone="owed" size="lg" />
            <LedgerRow
              label={t('landing.demo.name1')}
              hint={t('landing.demo.items1')}
              amount={350}
              tone="owed"
            />
            <LedgerRow
              label={t('landing.demo.name2')}
              hint={t('landing.demo.items2')}
              amount={1200}
              tone="owed"
            />
          </LedgerList>
        </Explained>

        <Explained
          id="reports"
          title={t('landing.reports.title')}
          text={t('landing.reports.text')}
          sampleFirst
        >
          <div>
            <p className="mb-2 text-sm font-semibold">{t('landing.demo.week')}</p>
            <LedgerList>
              <LedgerRow label={t('common.income')} amount={28450} tone="in" size="lg" />
              <LedgerRow label={t('common.expense')} amount={13900} tone="out" size="lg" />
            </LedgerList>
          </div>
        </Explained>

        <section aria-labelledby="steps" className="border-t border-border py-10 lg:py-16">
          <h2 id="steps" className="text-2xl font-bold lg:text-3xl">
            {t('landing.steps.title')}
          </h2>
          <ol className="mt-6 grid gap-6 lg:grid-cols-3 lg:gap-10">
            {[1, 2, 3].map((step) => (
              <li key={step} className="flex gap-4 lg:flex-col lg:gap-2">
                <span aria-hidden="true" className="w-8 text-3xl font-bold text-primary">
                  {step}
                </span>
                <div>
                  <h3 className="text-lg font-semibold">{t(`landing.steps.title${step}`)}</h3>
                  <p className="mt-1 text-base text-muted-foreground">
                    {t(`landing.steps.text${step}`)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section
          aria-labelledby="facts"
          className="border-t border-border py-10 lg:grid lg:grid-cols-[1fr_1.6fr] lg:gap-16 lg:py-16"
        >
          <h2 id="facts" className="text-2xl font-bold lg:text-3xl">
            {t('landing.facts.title')}
          </h2>
          <dl className="mt-3 divide-y divide-border lg:-mt-4">
            {['offline', 'private', 'mistake', 'calendar'].map((fact) => (
              <div key={fact} className="py-4">
                <dt className="text-lg font-semibold">{t(`landing.facts.${fact}Q`)}</dt>
                <dd className="mt-1 max-w-[60ch] text-base text-muted-foreground">
                  {t(`landing.facts.${fact}A`)}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section
          aria-labelledby="end"
          className="mb-10 rounded-xl bg-primary-container px-5 py-8 lg:flex lg:items-center lg:justify-between lg:gap-10 lg:px-12 lg:py-12"
        >
          <h2
            id="end"
            className="mb-5 text-2xl font-bold text-on-primary-container lg:mb-0 lg:text-3xl"
          >
            {t('landing.end.title')}
          </h2>
          <StartButton language={appLanguage} />
        </section>
      </main>

      <footer className={wrap}>
        <p className="border-t border-border py-6 text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">{t('brand.name')}</span>
          {' · '}
          {t('landing.footer')}
        </p>
      </footer>
    </>
  );
}
