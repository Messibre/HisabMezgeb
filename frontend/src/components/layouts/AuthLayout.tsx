import { Outlet } from 'react-router-dom';
import { OfflineBanner } from '@/components/common/OfflineBanner';

export default function AuthLayout() {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <OfflineBanner />
      <main id="main" tabIndex={-1} className="flex flex-1 flex-col focus:outline-none">
        <Outlet />
      </main>
    </div>
  );
}
