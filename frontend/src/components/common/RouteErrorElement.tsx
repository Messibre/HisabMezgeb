import { useRouteError } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import CrashScreen from './CrashScreen';

export default function RouteErrorElement() {
  const error = useRouteError();
  const { t } = useTranslation();

  return (
    <CrashScreen
      error={error}
      t={t}
      onRetry={() => window.location.reload()}
      onHome={() => window.location.assign('/home')}
    />
  );
}
