import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import BottomSheet from '@/components/common/BottomSheet';
import DateSelect from '@/components/common/DateSelect';
import { Button } from '@/components/ui/button';
import { isFutureDate, todayLocal } from '@/lib/date';

interface CustomRangeSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialFrom: string;
  initialTo: string;
  onApply: (from: string, to: string) => void;
}

export function CustomRangeSheet({
  open,
  onOpenChange,
  initialFrom,
  initialTo,
  onApply,
}: CustomRangeSheetProps) {
  const { t } = useTranslation();
  const today = todayLocal();
  const [from, setFrom] = useState(initialFrom || today);
  const [to, setTo] = useState(initialTo || today);
  const [error, setError] = useState('');

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (isFutureDate(from) || isFutureDate(to)) {
      setError(t('entries.errorFutureDate'));
      return;
    }
    if (from > to) {
      setError(t('entries.errorRangeOrder'));
      return;
    }
    setError('');
    onApply(from, to);
    onOpenChange(false);
  };

  const change = (set: (ymd: string) => void) => (ymd: string) => {
    set(ymd);
    setError('');
  };

  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} title={t('entries.customRangeTitle')}>
      <form onSubmit={handleApply} className="space-y-5">
        <DateSelect
          label={t('reports.fromDate')}
          id="custom-from"
          value={from}
          max={today}
          onChange={change(setFrom)}
        />
        <DateSelect
          label={t('reports.toDate')}
          id="custom-to"
          value={to}
          max={today}
          onChange={change(setTo)}
        />
        {error && (
          <p role="alert" className="text-sm font-semibold text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" size="lg" className="w-full">
          {t('entries.applyRange')}
        </Button>
      </form>
    </BottomSheet>
  );
}
