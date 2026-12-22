import type { ReactNode } from 'react';
import { WifiOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';

interface SubmitButtonProps {
  busy: boolean;
  busyLabel: string;
  /** Why the button does not work without internet. */
  offlineText: string;
  children: ReactNode;
}

export default function SubmitButton({
  busy,
  busyLabel,
  offlineText,
  children,
}: SubmitButtonProps) {
  const isOnline = useOnlineStatus();
  return (
    <div>
      <Button
        type="submit"
        size="lg"
        className="w-full"
        loading={busy}
        disabled={!isOnline}
        aria-describedby={isOnline ? undefined : 'submit-offline'}
      >
        {busy ? busyLabel : children}
      </Button>
      <div role="status">
        {!isOnline && (
          <p
            id="submit-offline"
            className="mt-3 flex items-start gap-2 text-sm font-semibold text-money-neutral-strong"
          >
            <WifiOff className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            {offlineText}
          </p>
        )}
      </div>
    </div>
  );
}
