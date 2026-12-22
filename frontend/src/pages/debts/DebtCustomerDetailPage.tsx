import { useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Banknote, Check, FileText, Pencil, Plus, Trash2 } from 'lucide-react';
import AppHeader from '@/components/common/AppHeader';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import EmptyState from '@/components/common/EmptyState';
import ErrorState from '@/components/common/ErrorState';
import ExportSheet from '@/components/common/ExportSheet';
import SkeletonRow, { SkeletonBlock } from '@/components/common/SkeletonRow';
import { Button } from '@/components/ui/button';
import { useDebtCustomerDetail, useDeleteDebtCustomer } from '@/hooks/useDebtCustomerDetail';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { toUserError } from '@/lib/errors';
import { useSaveFeedbackStore } from '@/store/saveFeedback.store';
import type { DebtCustomerDetail } from '@/types/api';
import { AddBorrowSheet } from './components/AddBorrowSheet';
import { AddPaymentSheet } from './components/AddPaymentSheet';
import { DebtHistoryList } from './components/DebtHistoryList';
import { EditCustomerSheet } from './components/EditCustomerSheet';
import { EditHistoryRecordSheet } from './components/EditHistoryRecordSheet';
import { FittedMoney } from './components/FittedMoney';

type OpenSheet = 'debt' | 'payment' | 'customer' | 'statement' | 'delete';

/** URL: ?edit=<id> opens that debt or payment ready to change. */
function CustomerAccount({ customer }: { customer: DebtCustomerDetail }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [openSheet, setOpenSheet] = useState<OpenSheet | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [deleteFailure, setDeleteFailure] = useState('');
  const isOnline = useOnlineStatus();
  const deleteCustomer = useDeleteDebtCustomer();
  const showSaved = useSaveFeedbackStore((s) => s.showSaved);

  // The server sends the oldest first.
  const history = useMemo(
    () => [...customer.history].reverse().sort((a, b) => b.date.localeCompare(a.date)),
    [customer.history]
  );
  const linkedId = searchParams.get('edit');
  const editingId = selectedId ?? linkedId;
  const editing = history.find((record) => record.id === editingId) ?? null;

  const closeEdit = () => {
    setSelectedId(null);
    if (!linkedId) return;
    setSearchParams(
      (prev) => {
        prev.delete('edit');
        return prev;
      },
      { replace: true, preventScrollReset: true }
    );
  };

  const owes = customer.balance > 0;
  const sheet = (name: OpenSheet) => ({
    open: openSheet === name,
    onOpenChange: (open: boolean) => setOpenSheet(open ? name : null),
  });

  const handleDelete = async () => {
    setDeleteFailure('');
    try {
      await deleteCustomer.mutateAsync(customer.id);
      showSaved({ kind: 'customer', action: 'deleted', name: customer.name });
      navigate('/debts');
    } catch (err) {
      setOpenSheet(null);
      setDeleteFailure(t(toUserError(err).messageKey));
    }
  };

  return (
    <>
      <div className="space-y-4">
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
            <div className="min-w-0 flex-1 basis-32">
              <h1 className="break-words text-xl font-bold text-foreground">{customer.name}</h1>
              {customer.note && (
                <p className="break-words text-sm text-muted-foreground">{customer.note}</p>
              )}
            </div>
            <Button
              type="button"
              variant="ghost"
              className="-mx-3 -mt-1.5 px-3"
              aria-label={t('debts.editCustomer')}
              onClick={() => setOpenSheet('customer')}
            >
              <Pencil aria-hidden="true" />
              {t('common.edit')}
            </Button>
          </div>

          <div className="@container mt-4 border-t border-border pt-4">
            {owes ? (
              <>
                <p className="text-sm font-medium text-muted-foreground">{t('debts.owesNow')}</p>
                <FittedMoney amount={customer.balance} size="page" />
              </>
            ) : (
              <p className="flex items-center gap-2 text-xl font-bold text-money-in">
                <Check className="h-7 w-7 shrink-0" aria-hidden="true" />
                {t(history.length > 0 ? 'debts.allPaid' : 'debts.noDebt')}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          {owes && (
            <Button
              type="button"
              size="lg"
              className="flex-auto px-4"
              onClick={() => setOpenSheet('payment')}
            >
              <Banknote aria-hidden="true" />
              {t('debts.addPayment')}
            </Button>
          )}
          <Button
            type="button"
            size="lg"
            variant={owes ? 'outline' : 'default'}
            className="flex-auto px-4"
            onClick={() => setOpenSheet('debt')}
          >
            <Plus aria-hidden="true" />
            {t('debts.addDebtHere')}
          </Button>
        </div>
      </div>

      <section aria-labelledby="debt-history-title" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <h2 id="debt-history-title" className="text-lg font-bold text-foreground">
            {t('debts.history')}
          </h2>
          {history.length > 0 && (
            <Button
              type="button"
              variant="ghost"
              className="-mx-3 px-3"
              onClick={() => setOpenSheet('statement')}
            >
              <FileText aria-hidden="true" />
              {t('export.shareStatement')}
            </Button>
          )}
        </div>
        <DebtHistoryList history={history} onSelectRecord={(record) => setSelectedId(record.id)} />
      </section>

      <div className="border-t border-border pt-6">
        {deleteFailure && (
          <p role="alert" className="mb-3 text-sm font-medium text-destructive">
            {t('debts.deleteFailed')} {deleteFailure}
          </p>
        )}
        <Button
          type="button"
          variant="destructive-outline"
          disabled={!isOnline}
          aria-describedby={!isOnline ? 'delete-customer-offline-notice' : undefined}
          className="w-full lg:w-auto"
          onClick={() => setOpenSheet('delete')}
        >
          <Trash2 aria-hidden="true" />
          {t('debts.deleteCustomer')}
        </Button>
        {!isOnline && (
          <p id="delete-customer-offline-notice" className="mt-2 text-sm text-foreground">
            {t('debts.deleteOffline')}
          </p>
        )}
      </div>

      <AddBorrowSheet
        {...sheet('debt')}
        customer={customer}
        onEditRecord={(_, recordId) => setSelectedId(recordId)}
      />
      <AddPaymentSheet
        {...sheet('payment')}
        customer={customer}
        onEditRecord={(_, recordId) => setSelectedId(recordId)}
      />
      <EditCustomerSheet {...sheet('customer')} customer={customer} />
      <EditHistoryRecordSheet customer={customer} record={editing} onClose={closeEdit} />
      <ExportSheet
        {...sheet('statement')}
        type="statement"
        customerId={customer.id}
        customerName={customer.name}
      />
      <ConfirmDialog
        {...sheet('delete')}
        title={t('debts.deleteCustomerTitle')}
        subject={
          <>
            <p className="break-words text-base font-bold text-foreground">{customer.name}</p>
            {owes ? (
              <p className="@container flex flex-wrap items-baseline gap-x-2 text-sm text-foreground">
                {t('debts.owesNow')}
                <FittedMoney amount={customer.balance} />
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">
                {t(history.length > 0 ? 'debts.allPaid' : 'debts.noDebt')}
              </p>
            )}
          </>
        }
        message={t(owes ? 'debts.deleteCustomerOwesMessage' : 'debts.deleteCustomerMessage')}
        confirmLabel={t('entries.delete')}
        onConfirm={() => void handleDelete()}
        loading={deleteCustomer.isPending}
      />
    </>
  );
}

interface DebtCustomerDetailPageProps {
  /** On a PC the list stays in view, so there is nowhere to go back to. */
  isBesideList?: boolean;
}

export default function DebtCustomerDetailPage({
  isBesideList = false,
}: DebtCustomerDetailPageProps) {
  const { customerId = '' } = useParams<{ customerId: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  useDocumentMeta({ titleKey: 'pages.customerDetail', noindex: true });
  const {
    data: customer,
    isError,
    error,
    fetchStatus,
    refetch,
  } = useDebtCustomerDetail(customerId);

  const content = () => {
    if (isError) {
      const { kind, messageKey, requestId } = toUserError(error);
      // A broken link has an id the server calls invalid; to him it is the same thing.
      if (kind === 'notFound' || kind === 'validation') {
        return (
          <EmptyState
            title={t('debts.customerNotFound')}
            description={t('debts.customerNotFoundDesc')}
            actionLabel={isBesideList ? undefined : t('debts.backToDebts')}
            onAction={() => navigate('/debts')}
          />
        );
      }
      return (
        <ErrorState message={t(messageKey)} requestId={requestId} onRetry={() => void refetch()} />
      );
    }
    if (customer) return <CustomerAccount customer={customer} />;
    if (fetchStatus === 'paused') return <ErrorState message={t('errors.offline.message')} />;
    return (
      <>
        <SkeletonBlock className="h-44 w-full rounded-xl" />
        <SkeletonBlock className="h-14 w-full rounded-full" />
        <div className="space-y-2">
          <SkeletonRow />
          <SkeletonRow />
          <SkeletonRow />
        </div>
      </>
    );
  };

  return (
    <>
      {!isBesideList && (
        <AppHeader
          title={t('debts.ledgerTitle')}
          headingTag="span"
          // An inline title cannot be shortened and would widen the page at large text sizes.
          backLabel={t('pages.debts')}
          onBack={() => navigate('/debts')}
        />
      )}
      <div
        className={`mx-auto max-w-xl space-y-6 px-4 pt-2 lg:mx-0 lg:max-w-3xl lg:px-8 ${isBesideList ? 'lg:pt-6' : ''}`}
      >
        {content()}
      </div>
    </>
  );
}
