import { Analytics } from '@vercel/analytics/react';
import { useLocation } from 'react-router-dom';
import { redactEvent, redactPath } from './analytics';

/** Counts page views of the app. Only the redacted address is ever handed over. */
export default function AppAnalytics() {
  const path = redactPath(useLocation().pathname);
  return <Analytics route={path} path={path} beforeSend={redactEvent} />;
}
