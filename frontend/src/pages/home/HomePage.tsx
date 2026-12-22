import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AppHeader from '@/components/common/AppHeader';
import { InstallBanner, IOSInstallCard } from '@/components/common/InstallPrompts';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { weekdayNames } from '@/lib/calendar';
import { formatFullDate, parseLocalDate, todayLocal } from '@/lib/date';
import { useAuthStore } from '@/store/auth.store';
import { ShopFigures } from './components/ShopFigures';
import { TodayIncome } from './components/TodayIncome';

export default function HomePage() {
  const { t, i18n } = useTranslation();
  useDocumentMeta({ titleKey: 'pages.home', noindex: true });
  const { account } = useAuthStore();
  const today = todayLocal();
  const shopName = account?.shopName?.trim();

  return (
    <>
      <AppHeader
        title={
          shopName ? t('home.greetingWithShop', { name: shopName }) : t('home.greetingDefault')
        }
        className="[&_h1]:line-clamp-2"
      />

      {/* With very large text a long amount wraps under its currency instead of being cut. */}
      <div className="mx-auto max-w-xl px-4 [&_.money-figures]:max-w-full [&_.money-figures]:flex-wrap lg:mx-0 lg:max-w-6xl lg:px-8">
        <p className="text-base text-muted-foreground">
          {t('home.todayDate', {
            weekday: weekdayNames(i18n.language)[parseLocalDate(today).getDay()],
            date: formatFullDate(today),
          })}
        </p>

        <div className="mt-4 space-y-6 lg:grid lg:grid-cols-2 lg:items-start lg:gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] xl:gap-12 lg:space-y-0">
          <div className="space-y-3">
            <TodayIncome today={today} />
            <Button asChild variant="outline" className="w-full">
              <Link to={`${ROUTES.ENTRIES}?type=expense`} state={{ focusAmount: true }}>
                {t('home.addExpense')}
              </Link>
            </Button>
          </div>
          <ShopFigures today={today} />
        </div>

        {/* After his own figures, so an offer to install never pushes the main button down. */}
        <div className="mt-6 max-w-xl space-y-3 empty:hidden">
          <InstallBanner />
          <IOSInstallCard />
        </div>
      </div>
    </>
  );
}
