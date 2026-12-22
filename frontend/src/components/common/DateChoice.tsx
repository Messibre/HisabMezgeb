import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { addDays, formatFullDate, todayLocal } from '@/lib/date';
import ChoiceGroup from './ChoiceGroup';
import DateSelect from './DateSelect';

export interface DateChoiceProps {
  /** Gregorian YYYY-MM-DD. */
  value: string;
  onChange: (ymd: string) => void;
  id?: string;
}

type DayChoice = 'today' | 'yesterday' | 'other';

/**
 * One tap for today or yesterday. The day, month and year lists open only for
 * "other day". The full date is always written out, so he can see which day it is.
 */
export default function DateChoice({ value, onChange, id }: DateChoiceProps) {
  const { t } = useTranslation();
  const today = todayLocal();
  const yesterday = addDays(today, -1);
  const [pickingOther, setPickingOther] = useState(false);

  const choice: DayChoice =
    pickingOther || (value !== today && value !== yesterday)
      ? 'other'
      : value === today
        ? 'today'
        : 'yesterday';

  // The lists open under the Save button on a phone: bring them into view.
  const listsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (pickingOther) listsRef.current?.scrollIntoView?.({ block: 'center' });
  }, [pickingOther]);

  const handleChoice = (next: DayChoice) => {
    setPickingOther(next === 'other');
    if (next === 'today') onChange(today);
    if (next === 'yesterday') onChange(yesterday);
  };

  return (
    <div>
      <ChoiceGroup
        label={
          <span className="flex flex-wrap items-baseline justify-between gap-x-3">
            {t('entries.dateLabel')}
            <span className="font-normal text-muted-foreground">{formatFullDate(value)}</span>
          </span>
        }
        choices={[
          { value: 'today', label: t('common.today') },
          { value: 'yesterday', label: t('common.yesterday') },
          { value: 'other', label: t('date.otherDay') },
        ]}
        value={choice}
        onChange={handleChoice}
      />
      {choice === 'other' && (
        <div ref={listsRef}>
          <DateSelect id={id} value={value} onChange={onChange} max={today} className="mt-3" />
        </div>
      )}
    </div>
  );
}
