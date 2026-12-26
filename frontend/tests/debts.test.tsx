import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import DebtsListPage from '@/pages/debts/DebtsListPage';
import api from '@/lib/axios';

vi.mock('@/lib/axios', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

const mockApi = api as unknown as {
  get: ReturnType<typeof vi.fn>;
  post: ReturnType<typeof vi.fn>;
};

function renderDebtsListPage(initialEntries = ['/debts']) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={initialEntries}>
        <Routes>
          <Route path="/debts" element={<DebtsListPage />} />
          <Route
            path="/debts/:customerId"
            element={<div data-testid="customer-detail-page">Customer Detail</div>}
          />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

const names = () => screen.queryAllByRole('heading', { level: 3 }).map((h) => h.textContent);

describe('DebtsListPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockApi.get.mockImplementation((url: string) => {
      if (url.startsWith('/reports/summary')) {
        return Promise.resolve({
          data: {
            totalIncome: 10000,
            totalBusinessExpenses: 2000,
            totalPersonalDraws: 500,
            totalFundingIn: 0,
            totalFundingOut: 0,
            totalOwedByCustomers: 4850,
          },
        });
      }
      if (url.startsWith('/debt-customers')) {
        return Promise.resolve({
          data: [
            { id: 'c1', name: 'Sara', note: 'Shop 4', balance: 850 },
            { id: 'c2', name: 'አበበ', note: null, balance: 1200 },
            { id: 'c3', name: 'Dawit', note: null, balance: 0 },
            { id: 'c4', name: 'Bethel', note: null, balance: 600 },
          ],
        });
      }
      return Promise.resolve({ data: [] });
    });
  });

  it('renders total owed from report summary, not changing on search', async () => {
    renderDebtsListPage(['/debts']);

    await waitFor(() => {
      expect(screen.getByText('4,850')).toBeInTheDocument();
    });

    const searchInput = screen.getByLabelText('Search by name or phone');
    fireEvent.change(searchInput, { target: { value: 'Sara' } });

    // Total owed remains 4,850
    expect(screen.getByText('4,850')).toBeInTheDocument();
  });

  it('sorts customers by highest balance first, with settled at bottom', async () => {
    renderDebtsListPage(['/debts']);

    await waitFor(() => {
      expect(screen.getByText('አበበ')).toBeInTheDocument();
    });

    // Order: አበበ (1200), Sara (850), Bethel (600), Dawit (0 - settled at bottom)
    expect(names()).toEqual(['አበበ', 'Sara', 'Bethel', 'Dawit']);
    // Paid-off customers say so in words, not only by colour.
    expect(
      within(screen.getByRole('link', { name: /Dawit/ })).getByText('Paid')
    ).toBeInTheDocument();
  });

  it('shows who, the note and the balance in one row that opens the customer', async () => {
    renderDebtsListPage(['/debts']);

    const row = await screen.findByRole('link', { name: /Sara/ });
    expect(row).toHaveAttribute('href', '/debts/c1');
    expect(row).toHaveTextContent('Shop 4');
    expect(row).toHaveTextContent('850');
  });

  it('searches while typing, by name or note, without asking the server again', async () => {
    renderDebtsListPage(['/debts']);
    await screen.findByText('Sara');
    const requests = mockApi.get.mock.calls.length;

    const searchInput = screen.getByLabelText('Search by name or phone');
    fireEvent.change(searchInput, { target: { value: 'sar' } });
    expect(names()).toEqual(['Sara']);

    fireEvent.change(searchInput, { target: { value: 'shop 4' } });
    expect(names()).toEqual(['Sara']);

    // The same sound typed with the other letter (ዐ for አ) finds the same person.
    fireEvent.change(searchInput, { target: { value: 'ዐበበ' } });
    expect(names()).toEqual(['አበበ']);

    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    expect(names()).toHaveLength(4);
    expect(mockApi.get.mock.calls.length).toBe(requests);
  });

  it('offers to record a debt for a name that was not found', async () => {
    renderDebtsListPage(['/debts?q=Unknown']);

    await screen.findByText(/No customer found for “Unknown”/i);
    fireEvent.click(screen.getByRole('button', { name: /Record a debt for “Unknown”/i }));

    expect(await screen.findByLabelText('Customer Name')).toHaveValue('Unknown');
    expect(screen.getByText('“Unknown” will be added as a new customer.')).toBeInTheDocument();
  });

  it('says what to do when there are no customers yet', async () => {
    mockApi.get.mockImplementation((url: string) =>
      Promise.resolve({
        data: url.startsWith('/reports/summary') ? { totalOwedByCustomers: 0 } : [],
      })
    );
    renderDebtsListPage(['/debts']);

    await screen.findByText('No debts recorded yet');
    expect(screen.queryByLabelText('Search by name or phone')).toBeNull();
    expect(screen.getAllByRole('button', { name: 'Record new debt' })).toHaveLength(1);
  });

  describe('recording a new debt', () => {
    const openSheet = async () => {
      renderDebtsListPage(['/debts']);
      await screen.findByText('Sara');
      fireEvent.click(screen.getByRole('button', { name: 'Record new debt' }));
      return screen.findByRole('dialog');
    };
    const type = (label: string | RegExp, value: string) =>
      fireEvent.change(screen.getByLabelText(label), { target: { value } });
    const save = () => fireEvent.click(screen.getByRole('button', { name: 'Save debt' }));

    beforeEach(() => {
      sessionStorage.clear();
      mockApi.post.mockImplementation((url: string) =>
        Promise.resolve({
          data: url.endsWith('/borrow-records')
            ? { id: 'b-1' }
            : { id: 'new-1', name: 'Kassahun', note: null, balance: 0 },
        })
      );
    });

    it('adds a new customer with the debt and opens that customer', async () => {
      await openSheet();
      type('Customer Name', 'Kassahun');
      type(/^Amount/, '300');
      type('What did they take?', '2 bags of sugar');
      type('Phone or note', 'Phone: 0911000000');
      save();

      await screen.findByTestId('customer-detail-page');
      expect(mockApi.post.mock.calls).toEqual([
        [
          '/debt-customers',
          { id: expect.any(String), name: 'Kassahun', note: 'Phone: 0911000000' },
        ],
        [
          '/debt-customers/new-1/borrow-records',
          expect.objectContaining({ amount: 300, itemsDescription: '2 bags of sugar' }),
        ],
      ]);
    });

    it('does not add the same person twice when only the debt failed', async () => {
      let failing = true;
      mockApi.post.mockImplementation((url: string) => {
        if (!url.endsWith('/borrow-records'))
          return Promise.resolve({ data: { id: 'new-1', name: 'Kassahun' } });
        return failing
          ? Promise.reject({ response: { status: 500 } })
          : Promise.resolve({ data: { id: 'b-1' } });
      });
      await openSheet();
      type('Customer Name', 'Kassahun');
      type(/^Amount/, '300');
      type('What did they take?', 'Oil');
      save();

      expect(await screen.findByRole('alert')).toHaveTextContent(/not saved/i);
      failing = false;
      await screen.findByRole('button', { name: 'Save debt' });
      save();

      await screen.findByTestId('customer-detail-page');
      const created = mockApi.post.mock.calls.filter(([url]) => url === '/debt-customers');
      expect(created).toHaveLength(1);
    });

    it('asks first when the name is already in the list, and uses the chosen customer', async () => {
      const sheet = await openSheet();
      type('Customer Name', 'sara ');
      type(/^Amount/, '50');
      type('What did they take?', 'Bread');
      save();

      expect(
        screen.getByText('This name is already in your list. Choose below.')
      ).toBeInTheDocument();
      expect(mockApi.post).not.toHaveBeenCalled();

      fireEvent.click(within(sheet).getByRole('button', { name: /Sara.*Choose/ }));
      await screen.findByRole('button', { name: 'Save debt' });
      save();

      await screen.findByTestId('customer-detail-page');
      expect(mockApi.post.mock.calls.map(([url]) => url)).toEqual([
        '/debt-customers/c1/borrow-records',
      ]);
    });

    it('lets another person have the same name', async () => {
      const sheet = await openSheet();
      type('Customer Name', 'Sara');
      type(/^Amount/, '50');
      type('What did they take?', 'Bread');
      fireEvent.click(within(sheet).getByRole('button', { name: /Someone else/ }));
      save();

      await screen.findByTestId('customer-detail-page');
      expect(mockApi.post).toHaveBeenCalledWith('/debt-customers', {
        id: expect.any(String),
        name: 'Sara',
        note: undefined,
      });
    });
  });
});
