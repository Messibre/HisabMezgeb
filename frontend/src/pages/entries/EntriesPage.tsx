import { useEffect, useMemo, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AppHeader from '@/components/common/AppHeader';
import SegmentedControl from '@/components/common/SegmentedControl';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { useEntryHistory } from '@/hooks/useEntryHistory';
import { useExpenseCategories } from '@/hooks/useExpenseCategories';
import { isFutureDate, todayLocal } from '@/lib/date';
import type { EntryItem, EntryType } from '@/lib/entries';
import { EditEntrySheet } from './components/EditEntrySheet';
import { EntryForm } from './components/EntryForm';
import { EntryHistory } from './components/EntryHistory';

/** `?date=` is a day as YYYY-MM-DD, or the word "today" in older links. Anything else means today. */
function dateFromUrl(value: string | null): string {
  const isDay =
    value !== null && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
  return isDay && !isFutureDate(value) ? value : todayLocal();
}

/**
 * URL: ?type=income|expense|funding, &date= chooses the day, and &edit=<id> together
 * with date opens that saved entry ready to change. The period of the list is there too.
 */
export default function EntriesPage() {
  const { t } = useTranslation();
  useDocumentMeta({ titleKey: 'pages.entries', noindex: true });
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

  const urlType = searchParams.get('type');
  const type: EntryType = urlType === 'expense' || urlType === 'funding' ? urlType : 'income';
  const [date, setDate] = useState(() => dateFromUrl(searchParams.get('date')));
  const [selected, setSelected] = useState<EntryItem | null>(null);

  const { data: categories } = useExpenseCategories();
  const personalCategoryIds = useMemo(
    () => new Set((categories ?? []).filter((c) => c.group === 'personal').map((c) => c.id)),
    [categories]
  );

  // The link is used once and then leaves the address, so Back does not open the entry again.
  const editInUrl = searchParams.get('edit');
  const [editId, setEditId] = useState(editInUrl);
  useEffect(() => {
    if (editInUrl) setSearchParams({ type }, { replace: true });
  }, [editInUrl, type, setSearchParams]);
  const linkedDay = editId ? date : '';
  const { data: linkedEntries } = useEntryHistory(type, linkedDay, linkedDay);
  const linked =
    editId && !editInUrl
      ? (linkedEntries as { id: string }[] | undefined)?.find((e) => e.id === editId)
      : undefined;
  const editing = selected ?? (linked ? ({ entryType: type, ...linked } as EntryItem) : null);

  const closeEdit = () => {
    setSelected(null);
    setEditId(null);
  };

  return (
    <>
      <AppHeader title={t('pages.entries')} />

      <div className="mx-auto max-w-xl space-y-6 px-4 pt-2 lg:mx-0 lg:grid lg:max-w-6xl lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:items-start lg:gap-8 xl:grid-cols-[minmax(0,27rem)_minmax(0,1fr)] xl:gap-12 lg:space-y-0 lg:px-8">
        <div className="space-y-6">
          <SegmentedControl
            ariaLabel={t('entries.typeLabel')}
            value={type}
            onChange={(next) =>
              setSearchParams((prev) => {
                prev.set('type', next);
                prev.delete('date');
                return prev;
              })
            }
            options={[
              { value: 'income', label: t('entries.tabIncome') },
              { value: 'expense', label: t('entries.tabExpense') },
              { value: 'funding', label: t('entries.tabFunding') },
            ]}
          />
          <EntryForm
            key={type}
            type={type}
            date={date}
            onDateChange={setDate}
            onEdit={setSelected}
            personalCategoryIds={personalCategoryIds}
            focusAmount={(location.state as { focusAmount?: boolean } | null)?.focusAmount === true}
          />
        </div>

        <EntryHistory
          key={type}
          type={type}
          personalCategoryIds={personalCategoryIds}
          onSelect={setSelected}
        />
      </div>

      <EditEntrySheet
        entry={editing}
        personalCategoryIds={personalCategoryIds}
        onClose={closeEdit}
      />
    </>
  );
}
