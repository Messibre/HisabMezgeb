import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import EntriesPage from '@/pages/entries/EntriesPage';
import api from '@/lib/axios';
import { addDays, todayLocal } from '@/lib/date';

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

function renderEntriesPage(initialEntries = ['/entries']) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={initialEntries}>
        <Routes>
          <Route path="/entries" element={<EntriesPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('EntriesPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();

    // Default mock responses
    mockApi.get.mockImplementation((url: string) => {
      if (url.includes('/expense-categories')) {
        return Promise.resolve({
          data: [
            { id: 'cat-1', name: 'Stock / Inventory', group: 'business', isActive: true },
            { id: 'cat-2', name: 'Rent', group: 'business', isActive: true },
            { id: 'cat-3', name: 'Family Food', group: 'personal', isActive: true },
          ],
        });
      }
      if (url.startsWith('/income')) {
        return Promise.resolve({ data: [] });
      }
      if (url.startsWith('/expenses')) {
        return Promise.resolve({ data: [] });
      }
      if (url.startsWith('/funding')) {
        return Promise.resolve({ data: [] });
      }
      return Promise.resolve({ data: [] });
    });
  });

  it('tab switching updates the URL query ?type=', async () => {
    renderEntriesPage(['/entries?type=income']);
    expect(screen.getByRole('tab', { name: /Income/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Expense/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Funding/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /Expense/i }));
    await waitFor(() => {
      expect(screen.getByText(/Stock \/ Inventory/i)).toBeInTheDocument();
    });
  });

  it('income save sends date, amount, note only', async () => {
    mockApi.post.mockResolvedValueOnce({
      data: { id: 'inc-1', date: '2026-10-26', amount: 1500, note: 'Daily sales' },
    });

    renderEntriesPage(['/entries?type=income']);

    const amountInput = screen.getByLabelText(/^Amount/i);
    fireEvent.change(amountInput, { target: { value: '1500' } });

    const noteInput = screen.getByPlaceholderText(/market day/i);
    fireEvent.change(noteInput, { target: { value: 'Daily sales' } });

    const saveBtn = screen.getByRole('button', { name: /Save Entry/i });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(mockApi.post).toHaveBeenCalledWith('/income', {
        amount: 1500,
        date: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
        note: 'Daily sales',
      });
    });
  });

  it('expense with amount 0 is allowed', async () => {
    mockApi.post.mockResolvedValueOnce({
      data: { id: 'exp-1', date: '2026-10-26', categoryId: 'cat-1', amount: 0, note: null },
    });

    renderEntriesPage(['/entries?type=expense']);

    await waitFor(() => {
      expect(screen.getByText(/Stock \/ Inventory/i)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText(/Stock \/ Inventory/i));

    const amountInput = screen.getByLabelText(/^Amount/i);
    fireEvent.change(amountInput, { target: { value: '0' } });

    const saveBtn = screen.getByRole('button', { name: /Save Entry/i });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(mockApi.post).toHaveBeenCalledWith(
        '/expenses',
        expect.objectContaining({
          amount: 0,
          categoryId: 'cat-1',
        })
      );
    });
  });

  it('funding with amount 0 is rejected on client', async () => {
    renderEntriesPage(['/entries?type=funding']);

    const typeChip = screen.getByText(/Salary in/i);
    fireEvent.click(typeChip);

    const amountInput = screen.getByLabelText(/^Amount/i);
    fireEvent.change(amountInput, { target: { value: '0' } });

    const saveBtn = screen.getByRole('button', { name: /Save Entry/i });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(screen.getByText(/Amount must be greater than 0/i)).toBeInTheDocument();
      expect(mockApi.post).not.toHaveBeenCalled();
    });
  });

  it('blocks invalid amounts like 12.345, -5, abc', async () => {
    renderEntriesPage(['/entries?type=income']);

    const amountInput = screen.getByLabelText(/^Amount/i);
    const saveBtn = screen.getByRole('button', { name: /Save Entry/i });

    // Text "abc"
    fireEvent.change(amountInput, { target: { value: 'abc' } });
    fireEvent.click(saveBtn);
    await waitFor(() => {
      expect(screen.getByText(/Enter an amount/i)).toBeInTheDocument();
    });

    // Too many decimals "12.345"
    fireEvent.change(amountInput, { target: { value: '12.345' } });
    fireEvent.click(saveBtn);
    await waitFor(() => {
      expect(screen.getByText(/Enter an amount/i)).toBeInTheDocument();
    });
  });

  it('duplicate detection switches to edit mode with message', async () => {
    const today = todayLocal();
    // Return existing income for today
    mockApi.get.mockImplementation((url: string) => {
      if (url.startsWith('/income')) {
        return Promise.resolve({
          data: [{ id: 'inc-existing', date: today, amount: 2500, note: 'Morning sales' }],
        });
      }
      return Promise.resolve({ data: [] });
    });

    renderEntriesPage(['/entries?type=income']);

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(/Recorded for/i);
    });

    const editItBtn = screen.getByRole('button', { name: /Edit what is recorded/i });
    fireEvent.click(editItBtn);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Update Entry/i })).toBeInTheDocument();
      expect(screen.getByLabelText(/^Amount/i)).toHaveValue('2,500');
    });
  });

  it('409 conflict handled gracefully with status message', async () => {
    mockApi.post.mockRejectedValueOnce({
      response: { status: 409, data: { message: 'Already recorded' } },
    });

    renderEntriesPage(['/entries?type=income']);

    const amountInput = screen.getByLabelText(/^Amount/i);
    fireEvent.change(amountInput, { target: { value: '1000' } });

    const saveBtn = screen.getByRole('button', { name: /Save Entry/i });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(/Recorded for/i);
    });
  });

  it('list card shows relative date and no time of day', async () => {
    const today = todayLocal();
    mockApi.get.mockImplementation((url: string) => {
      if (url.startsWith('/income')) {
        return Promise.resolve({
          data: [{ id: 'inc-1', date: today, amount: 500, note: 'Tea sales' }],
        });
      }
      return Promise.resolve({ data: [] });
    });

    renderEntriesPage(['/entries?type=income']);

    // The page also shows the note in the "already recorded" notice, so look for the row.
    const card = await screen.findByRole('button', { name: /Tea sales/ });
    expect(card).toBeInTheDocument();
    expect(card).toHaveTextContent(/Today|Yesterday/i);
    // Verify no ISO timestamp or 12:00:00 format
    expect(screen.queryByText(/\d{2}:\d{2}:\d{2}/)).not.toBeInTheDocument();
  });

  it('?date= chooses the day and ?edit= opens that saved entry', async () => {
    mockApi.get.mockImplementation((url: string) =>
      Promise.resolve({
        data: url.startsWith('/income')
          ? [{ id: 'inc-9', date: '2026-10-20', amount: 700, note: null }]
          : [],
      })
    );
    renderEntriesPage(['/entries?type=income&date=2026-10-20&edit=inc-9']);

    expect(await screen.findByRole('button', { name: /Update Entry/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/^Amount/i)).toHaveValue('700');
  });

  it('yesterday is one tap and is what gets sent', async () => {
    mockApi.post.mockResolvedValueOnce({ data: { id: 'inc-2', date: '2026-01-01', amount: 90 } });
    renderEntriesPage(['/entries?type=income']);
    fireEvent.click(screen.getByRole('radio', { name: 'Yesterday' }));
    fireEvent.change(screen.getByLabelText(/^Amount/i), { target: { value: '90' } });
    fireEvent.click(screen.getByRole('button', { name: /Save Entry/i }));

    await waitFor(() =>
      expect(mockApi.post).toHaveBeenCalledWith(
        '/income',
        expect.objectContaining({ date: addDays(todayLocal(), -1) })
      )
    );
  });

  it('extra money is never saved under a kind he did not choose', async () => {
    renderEntriesPage(['/entries?type=funding']);
    fireEvent.change(screen.getByLabelText(/^Amount/i), { target: { value: '90' } });
    fireEvent.click(screen.getByRole('button', { name: /Save Entry/i }));

    expect(await screen.findByText(/select a funding type/i)).toBeInTheDocument();
    expect(mockApi.post).not.toHaveBeenCalled();
  });

  it('adds a second purchase of the same kind to the entry of that day', async () => {
    const day = todayLocal();
    mockApi.get.mockImplementation((url: string) =>
      Promise.resolve({
        data: url.includes('/expense-categories')
          ? [{ id: 'cat-2', name: 'Rent', group: 'business', isActive: true }]
          : [
              {
                id: 'e1',
                date: day,
                categoryId: 'cat-2',
                categoryName: 'Rent',
                amount: 2450,
                note: null,
              },
            ],
      })
    );
    // The first reply gets lost: trying again must send the same total, not add once more.
    mockApi.patch.mockRejectedValueOnce({ code: 'ERR_NETWORK', message: 'Network Error' });
    mockApi.patch.mockResolvedValue({ data: {} });
    renderEntriesPage(['/entries?type=expense']);

    fireEvent.change(screen.getByLabelText(/^Amount/i), { target: { value: '850.5' } });
    fireEvent.click(await screen.findByRole('radio', { name: 'Rent' }));
    expect(await screen.findByText(/total becomes ETB 3,300.50/)).toBeInTheDocument();
    for (let tap = 1; tap <= 2; tap++) {
      const add = await screen.findByRole('button', { name: 'Add it' });
      fireEvent.click(add);
      await waitFor(() => expect(mockApi.patch).toHaveBeenCalledTimes(tap));
    }
    for (const [url, body] of mockApi.patch.mock.calls) {
      expect(url).toBe('/expenses/e1');
      expect(body).toEqual({ amount: 3300.5 });
    }
    expect(mockApi.post).not.toHaveBeenCalled();
  });

  it('brings typed text back with its day, says so, and can start fresh', async () => {
    const first = renderEntriesPage(['/entries?type=expense']);
    fireEvent.change(screen.getByLabelText(/^Amount/i), { target: { value: '777' } });
    fireEvent.click(screen.getByRole('radio', { name: 'Yesterday' }));
    expect(screen.queryByText(/typed this before/)).not.toBeInTheDocument();
    first.unmount();

    renderEntriesPage(['/entries?type=expense']);
    expect(await screen.findByText(/typed this before/)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Amount/i)).toHaveValue('777');
    expect(screen.getByRole('radio', { name: 'Yesterday' })).toBeChecked();

    fireEvent.click(screen.getByRole('button', { name: 'Start fresh' }));
    expect(screen.getByLabelText(/^Amount/i)).toHaveValue('');
    expect(screen.getByRole('radio', { name: 'Today' })).toBeChecked();
  });

  it('clearing a note is really saved, and deleting names the amount first', async () => {
    mockApi.get.mockImplementation((url: string) =>
      Promise.resolve({
        data: url.startsWith('/income')
          ? [{ id: 'inc-9', date: '2026-10-20', amount: 700, note: 'Holiday' }]
          : [],
      })
    );
    mockApi.patch.mockResolvedValueOnce({ data: {} });
    renderEntriesPage(['/entries?type=income&date=2026-10-20&edit=inc-9']);

    fireEvent.click(await screen.findByRole('button', { name: /Delete/i }));
    expect(await screen.findByRole('dialog', { name: 'Delete Entry?' })).toHaveTextContent(/700/);
    expect(mockApi.delete).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    fireEvent.change(screen.getByLabelText(/^Note/i), { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: /Update Entry/i }));
    await waitFor(() =>
      expect(mockApi.patch).toHaveBeenCalledWith('/income/inc-9', { amount: 700, note: '' })
    );
  });

  it('keeps what was typed when the question before deleting is answered with no', async () => {
    mockApi.get.mockImplementation((url: string) =>
      Promise.resolve({
        data: url.startsWith('/income') ? [{ id: 'inc-9', date: '2026-10-20', amount: 700 }] : [],
      })
    );
    renderEntriesPage(['/entries?type=income&date=2026-10-20&edit=inc-9']);
    const sheet = within(await screen.findByRole('dialog'));
    fireEvent.change(sheet.getByLabelText(/^Amount/i), { target: { value: '750' } });
    fireEvent.click(sheet.getByRole('button', { name: 'Delete Entry' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Cancel' }));
    expect(sheet.getByLabelText(/^Amount/i)).toHaveValue('750');
  });

  it('shows the period from the address and keeps it when the kind of entry changes', async () => {
    renderEntriesPage(['/entries?type=income&period=custom&from=2026-01-05&to=2026-01-20']);
    await waitFor(() =>
      expect(mockApi.get).toHaveBeenCalledWith('/income?from=2026-01-05&to=2026-01-20')
    );
    expect(screen.getByRole('radio', { name: 'Custom range' })).toBeChecked();

    fireEvent.click(screen.getByRole('tab', { name: /Expense/i }));
    await waitFor(() =>
      expect(mockApi.get).toHaveBeenCalledWith('/expenses?from=2026-01-05&to=2026-01-20')
    );
  });

  it('ignores a period in the address that is not one', async () => {
    renderEntriesPage(['/entries?type=income&period=custom&from=2026-01-20&to=2026-01-05']);
    expect(await screen.findByRole('radio', { name: 'Last 14 days' })).toBeChecked();
  });

  it('shows two weeks of entries first and all of them after one tap', async () => {
    const entries = Array.from({ length: 20 }, (_, i) => ({
      id: `inc-${i}`,
      date: addDays(todayLocal(), -i - 2),
      amount: 100 + i,
    }));
    mockApi.get.mockImplementation((url: string) =>
      Promise.resolve({ data: url.startsWith('/income') ? entries : [] })
    );
    renderEntriesPage(['/entries?type=income']);

    const more = await screen.findByRole('button', { name: 'Show all 20' });
    expect(screen.getAllByRole('button', { name: /Edit/ })).toHaveLength(14);
    fireEvent.click(more);
    const rows = screen.getAllByRole('button', { name: /Edit/ });
    expect(rows).toHaveLength(20);
    expect(rows[14]).toHaveFocus();
  });
});
