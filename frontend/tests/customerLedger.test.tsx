import { describe, it, expect, vi, beforeEach } from 'vitest';
import { act, render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import DebtCustomerDetailPage from '@/pages/debts/DebtCustomerDetailPage';
import api from '@/lib/axios';

vi.mock('@/lib/axios', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

const mockApi = api as unknown as {
  get: ReturnType<typeof vi.fn>;
  post: ReturnType<typeof vi.fn>;
  patch: ReturnType<typeof vi.fn>;
  delete: ReturnType<typeof vi.fn>;
};

function renderLedgerPage(customerId = 'cust-123') {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[`/debts/${customerId}`]}>
        <Routes>
          <Route path="/debts" element={<div data-testid="debts-list-page">Debts List</div>} />
          <Route path="/debts/:customerId" element={<DebtCustomerDetailPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('DebtCustomerDetailPage (Ledger)', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockApi.get.mockImplementation((url: string) => {
      if (url === '/debt-customers/cust-123') {
        return Promise.resolve({
          data: {
            id: 'cust-123',
            name: 'Abebe Kebede',
            note: 'Phone: 0911223344',
            balance: 1500,
            history: [
              {
                id: 'pay-1',
                kind: 'payment',
                date: '2026-10-26',
                amount: 500,
                itemsDescription: null,
                note: 'Cash payment',
              },
              {
                id: 'bor-1',
                kind: 'borrow',
                date: '2026-10-25',
                amount: 2000,
                itemsDescription: '2 bags of flour, 1 oil',
                note: null,
              },
            ],
          },
        });
      }
      return Promise.reject({ response: { status: 404 } });
    });
  });

  it('shows balance directly from the server API value', async () => {
    renderLedgerPage('cust-123');

    await waitFor(() => {
      expect(screen.getByText('Abebe Kebede')).toBeInTheDocument();
    });

    expect(screen.getByText('1,500')).toBeInTheDocument();
  });

  it('renders history items with explicit text labels Debt and Payment', async () => {
    renderLedgerPage('cust-123');

    await waitFor(() => {
      expect(screen.getByText('Abebe Kebede')).toBeInTheDocument();
    });

    expect(screen.getByText('Debt')).toBeInTheDocument();
    expect(screen.getByText('Payment')).toBeInTheDocument();
    expect(screen.getByText('2 bags of flour, 1 oil')).toBeInTheDocument();
    // Neither is income nor shop expense: no plus, no minus, and not announced as such.
    const history = screen.getByRole('region', { name: 'History' });
    expect(history.textContent).not.toMatch(/[+−]|Income|Expense/);
  });

  it('full amount toggle fills current balance and edits switch to part of it', async () => {
    renderLedgerPage('cust-123');

    await waitFor(() => {
      expect(screen.getByText('Abebe Kebede')).toBeInTheDocument();
    });

    const addPaymentBtn = screen.getByRole('button', { name: 'Record payment' });
    fireEvent.click(addPaymentBtn);

    expect(screen.getByRole('heading', { name: 'Record payment' })).toBeInTheDocument();

    // Click "Full amount"
    const fullOption = screen.getByRole('radio', { name: /Full amount/i });
    fireEvent.click(fullOption);

    const amountInput = screen.getByLabelText(/^Amount/i);
    expect(amountInput).toHaveValue('1,500');

    // Editing the amount moves the choice to "Part of it"
    fireEvent.change(amountInput, { target: { value: '800' } });
    const partOption = screen.getByRole('radio', { name: /Part of it/i });
    expect(partOption).toHaveAttribute('aria-checked', 'true');
  });

  it('client blocks payment amount greater than current balance', async () => {
    renderLedgerPage('cust-123');

    await waitFor(() => {
      expect(screen.getByText('Abebe Kebede')).toBeInTheDocument();
    });

    const addPaymentBtn = screen.getByRole('button', { name: 'Record payment' });
    fireEvent.click(addPaymentBtn);

    const amountInput = screen.getByLabelText(/^Amount/i);
    fireEvent.change(amountInput, { target: { value: '2500' } });

    const saveBtn = screen.getByRole('button', { name: 'Save payment' });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(screen.getByText(/Cannot be more than what is owed/i)).toBeInTheDocument();
      expect(mockApi.post).not.toHaveBeenCalled();
    });
  });

  it('offers no payment when nothing is owed', async () => {
    mockApi.get.mockResolvedValueOnce({
      data: {
        id: 'cust-settled',
        name: 'Dawit Settled',
        note: null,
        balance: 0,
        history: [
          { id: 'b', kind: 'borrow', date: '2026-10-01', amount: 40, itemsDescription: 'Tea' },
          { id: 'p', kind: 'payment', date: '2026-10-02', amount: 40, itemsDescription: null },
        ],
      },
    });

    renderLedgerPage('cust-settled');

    await waitFor(() => {
      expect(screen.getByText('Dawit Settled')).toBeInTheDocument();
    });

    expect(screen.getByText(/All paid/i)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Record payment' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Add debt' })).toBeEnabled();
  });

  it('renders 404 state when customer is not found with button back to /debts', async () => {
    mockApi.get.mockRejectedValueOnce({
      response: { status: 404 },
    });

    renderLedgerPage('cust-non-existent');

    await waitFor(() => {
      expect(screen.getByText(/Customer not found/i)).toBeInTheDocument();
    });

    const backBtn = screen.getByRole('button', { name: /Go to the debts list/i });
    fireEvent.click(backBtn);

    expect(screen.getByTestId('debts-list-page')).toBeInTheDocument();
  });

  it('saving a payment NEVER calls any income endpoint', async () => {
    mockApi.post.mockResolvedValueOnce({
      data: {
        payment: { id: 'p-1', customerId: 'cust-123', date: '2026-10-26', amount: 500, note: null },
        newBalance: 1000,
      },
    });

    renderLedgerPage('cust-123');

    await waitFor(() => {
      expect(screen.getByText('Abebe Kebede')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Record payment' }));

    const amountInput = screen.getByLabelText(/^Amount/i);
    fireEvent.change(amountInput, { target: { value: '500' } });

    const saveBtn = screen.getByRole('button', { name: 'Save payment' });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(mockApi.post).toHaveBeenCalledWith(
        '/debt-customers/cust-123/payments',
        expect.objectContaining({ amount: 500 })
      );
    });

    // Assert it NEVER called /income
    const calls = mockApi.post.mock.calls;
    const incomeCalls = calls.filter(([url]) => url.startsWith('/income'));
    expect(incomeCalls).toHaveLength(0);
  });

  const openLedger = async () => {
    renderLedgerPage('cust-123');
    await screen.findByText('Abebe Kebede');
  };
  const offline = () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    fireEvent(window, new Event('offline'));
  };

  it('shows what will be left while he types a payment, and nothing false when it is too much', async () => {
    await openLedger();
    fireEvent.click(screen.getByRole('button', { name: 'Record payment' }));
    const left = () => screen.getByText('Left after this payment').parentElement;

    fireEvent.change(screen.getByLabelText(/^Amount/i), { target: { value: '400' } });
    expect(left()).toHaveTextContent('1,100');

    fireEvent.change(screen.getByLabelText(/^Amount/i), { target: { value: '1500.01' } });
    expect(left()).toHaveTextContent('—');
    expect(screen.getByRole('alert')).toHaveTextContent('Cannot be more than what is owed');
  });

  it('loads the note of a record and leaves it alone unless he changes it', async () => {
    mockApi.patch.mockResolvedValue({ data: { id: 'pay-1', note: 'Cash payment' } });
    await openLedger();
    fireEvent.click(screen.getByRole('button', { name: /Payment.*500/ }));

    await waitFor(() => expect(screen.getByLabelText('Note')).toHaveValue('Cash payment'));
    expect(mockApi.patch).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/^Amount/i), { target: { value: '600' } });
    fireEvent.click(screen.getByRole('button', { name: 'Update Entry' }));
    await waitFor(() =>
      expect(mockApi.patch).toHaveBeenLastCalledWith('/debt-payments/pay-1', { amount: 600 })
    );
  });

  it('saves an emptied note', async () => {
    mockApi.patch.mockResolvedValue({ data: { id: 'pay-1', note: 'Cash payment' } });
    await openLedger();
    fireEvent.click(screen.getByRole('button', { name: /Payment.*500/ }));
    await waitFor(() => expect(screen.getByLabelText('Note')).toHaveValue('Cash payment'));

    fireEvent.change(screen.getByLabelText('Note'), { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: 'Update Entry' }));
    await waitFor(() =>
      expect(mockApi.patch).toHaveBeenLastCalledWith('/debt-payments/pay-1', {
        amount: 500,
        note: '',
      })
    );
  });

  it('does not let a debt drop below what was already paid', async () => {
    mockApi.patch.mockResolvedValue({ data: { id: 'bor-1', note: null } });
    await openLedger();
    fireEvent.click(screen.getByRole('button', { name: /Debt.*2,000/ }));
    expect(await screen.findByRole('button', { name: 'Delete this debt' })).toBeDisabled();

    fireEvent.change(screen.getByLabelText(/^Amount/i), { target: { value: '400' } });
    fireEvent.click(screen.getByRole('button', { name: 'Update Entry' }));
    expect(await screen.findByText(/More than this was already paid/)).toBeInTheDocument();
    expect(mockApi.patch).not.toHaveBeenCalled();
  });

  it('repeats a payment with the same id when the reply got lost', async () => {
    mockApi.post.mockRejectedValueOnce({ code: 'ERR_NETWORK', message: 'Network Error' });
    mockApi.post.mockResolvedValue({ data: { payment: { id: 'p9' }, newBalance: 1100 } });
    await openLedger();
    fireEvent.click(screen.getByRole('button', { name: 'Record payment' }));
    fireEvent.change(screen.getByLabelText(/^Amount/i), { target: { value: '400' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save payment' }));

    expect(await screen.findByText(/could not check if it was saved/)).toBeInTheDocument();
    expect(screen.queryByText(/not saved/)).not.toBeInTheDocument();
    // Until that is known, only the very same payment can be sent.
    expect(screen.getByLabelText(/^Amount/i)).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: 'Save payment' }));
    await waitFor(() => expect(mockApi.post).toHaveBeenCalledTimes(2));
    const [first, second] = mockApi.post.mock.calls;
    expect(first[1].id).toMatch(/^[0-9a-f-]{36}$/);
    expect(second).toEqual(first);
  });

  it('closes the open sheet with the Back button and stays on the page', async () => {
    await openLedger();
    fireEvent.click(screen.getByRole('button', { name: 'Record payment' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    act(() => window.history.back());
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByRole('button', { name: 'Record payment' })).toBeInTheDocument();
  });

  it('names the payment before deleting it', async () => {
    mockApi.patch.mockResolvedValue({ data: { id: 'pay-1', note: null } });
    mockApi.delete.mockResolvedValue({});
    await openLedger();
    fireEvent.click(screen.getByRole('button', { name: /Payment.*500/ }));
    fireEvent.click(await screen.findByRole('button', { name: 'Delete this payment' }));

    // The same sheet asks; no second window opens on top of it.
    const dialog = await screen.findByRole('dialog', { name: 'Delete this payment?' });
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
    expect(dialog).toHaveTextContent('500');
    expect(dialog).toHaveTextContent('Abebe Kebede');
    expect(dialog).toHaveTextContent('October 26, 2026');
    expect(within(dialog).getByRole('button', { name: 'Cancel' })).toHaveFocus();
    expect(mockApi.delete).not.toHaveBeenCalled();

    // Back answers "no": the record is open again, not the page behind it.
    act(() => window.history.back());
    await screen.findByRole('dialog', { name: 'Edit payment' });
    fireEvent.click(screen.getByRole('button', { name: 'Delete this payment' }));
    const question = await screen.findByRole('dialog', { name: 'Delete this payment?' });
    fireEvent.click(within(question).getByRole('button', { name: 'Delete this payment' }));
    await waitFor(() => expect(mockApi.delete).toHaveBeenCalledWith('/debt-payments/pay-1'));
  });

  it('names the customer and what they owe before deleting them', async () => {
    mockApi.delete.mockResolvedValue({});
    await openLedger();
    fireEvent.click(screen.getByRole('button', { name: 'Delete this customer' }));

    const dialog = await screen.findByRole('alertdialog');
    expect(dialog).toHaveTextContent('Abebe Kebede');
    expect(dialog).toHaveTextContent('1,500');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));
    expect(await screen.findByTestId('debts-list-page')).toBeInTheDocument();
    expect(mockApi.delete).toHaveBeenCalledWith('/debt-customers/cust-123');
  });

  it('keeps every save and delete closed while there is no internet', async () => {
    mockApi.patch.mockResolvedValue({ data: { id: 'pay-1', note: null } });
    await openLedger();
    offline();
    expect(screen.getByRole('button', { name: 'Delete this customer' })).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: 'Edit customer' }));
    expect(await screen.findByRole('button', { name: 'Update Entry' })).toBeDisabled();
    expect(within(screen.getByRole('dialog')).getByText(/No internet/)).toBeInTheDocument();
    vi.restoreAllMocks();
  });
});
