import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import BottomSheet from '@/components/common/BottomSheet';
import FormField from '@/components/common/FormField';
import OfflineSaveNotice from '@/components/common/OfflineSaveNotice';
import SaveBar from '@/components/common/SaveBar';
import SaveError from '@/components/common/SaveError';
import TextInput from '@/components/common/TextInput';
import { Button } from '@/components/ui/button';
import { useUpdateDebtCustomer } from '@/hooks/useDebtCustomers';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { useSubmitGuard } from '@/hooks/useSubmitGuard';
import { useUnsavedInput } from '@/hooks/useUnsavedInput';
import { saveFailure, type SaveFailure } from '@/lib/save';
import { useSaveFeedbackStore } from '@/store/saveFeedback.store';
import type { DebtCustomer } from '@/types/api';

interface EditCustomerSheetProps {
  customer: DebtCustomer;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function EditCustomerForm({ customer, onClose }: { customer: DebtCustomer; onClose: () => void }) {
  const { t } = useTranslation();
  const [name, setName] = useState(customer.name);
  const [note, setNote] = useState(customer.note ?? '');
  const [nameError, setNameError] = useState('');
  const [failure, setFailure] = useState<SaveFailure | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  const updateCustomer = useUpdateDebtCustomer();
  const isOnline = useOnlineStatus();
  const { run, busy } = useSubmitGuard();
  const showSaved = useSaveFeedbackStore((s) => s.showSaved);
  useUnsavedInput(name !== customer.name || note !== (customer.note ?? ''));

  const save = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setNameError(t('debts.nameRequired'));
      nameRef.current?.focus();
      return;
    }
    setFailure(null);
    try {
      // An emptied note is sent as '' so that clearing it is really saved.
      await updateCustomer.mutateAsync({
        id: customer.id,
        payload: { name: trimmed, note: note.trim() },
      });
      showSaved({ kind: 'customer', action: 'updated', name: trimmed });
      onClose();
    } catch (err) {
      setFailure(saveFailure(err, t));
    }
  };

  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        if (isOnline) void run(save);
      }}
    >
      <FormField htmlFor="edit-customer-name" label={t('debts.customerName')} error={nameError}>
        <TextInput
          ref={nameRef}
          id="edit-customer-name"
          autoComplete="off"
          maxLength={100}
          value={name}
          hasError={!!nameError}
          aria-describedby={nameError ? 'edit-customer-name-error' : undefined}
          onChange={(e) => {
            setName(e.target.value);
            setNameError('');
          }}
        />
      </FormField>

      <FormField htmlFor="edit-customer-note" label={t('debts.contactLabel')} optional>
        <TextInput
          id="edit-customer-note"
          maxLength={500}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder={t('debts.notePlaceholder')}
        />
      </FormField>

      <SaveBar inSheet>
        <SaveError kind="customer" failure={failure} />
        <Button
          type="submit"
          size="lg"
          className="w-full"
          loading={busy}
          disabled={!isOnline}
          aria-describedby={!isOnline ? 'edit-customer-offline-notice' : undefined}
        >
          {t(busy ? 'common.saving' : 'entries.updateEntry')}
        </Button>
        {!isOnline && <OfflineSaveNotice id="edit-customer-offline-notice" />}
      </SaveBar>
    </form>
  );
}

export function EditCustomerSheet({ customer, open, onOpenChange }: EditCustomerSheetProps) {
  const { t } = useTranslation();
  return (
    <BottomSheet open={open} onOpenChange={onOpenChange} title={t('debts.editCustomer')}>
      <EditCustomerForm customer={customer} onClose={() => onOpenChange(false)} />
    </BottomSheet>
  );
}
