import { useTranslation } from 'react-i18next';
import ChoiceGroup from './ChoiceGroup';

export type PeriodType = 'today' | 'week' | 'month' | 'custom';

interface PeriodPickerProps {
  value: PeriodType;
  onChange: (value: PeriodType) => void;
}

export function PeriodPicker({ value, onChange }: PeriodPickerProps) {
  const { t } = useTranslation();

  return (
    <ChoiceGroup
      layout="wrap"
      className="[&_[role=radio]]:flex-1 [&_[role=radio]]:basis-36"
      ariaLabel={t('reports.period')}
      value={value}
      onChange={onChange}
      choices={[
        { value: 'today', label: t('reports.today') },
        { value: 'week', label: t('reports.thisWeek') },
        { value: 'month', label: t('reports.thisMonth') },
        { value: 'custom', label: t('reports.custom') },
      ]}
    />
  );
}
