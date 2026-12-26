import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import HomePage from '@/pages/home/HomePage';
import * as dateUtils from '@/lib/date';

const mockUseAuthStore = vi.fn();
const mockUseTodayIncome = vi.fn();
const mockUseReportSummary = vi.fn();

vi.mock('@/store/auth.store', () => ({
  useAuthStore: () => mockUseAuthStore(),
}));

vi.mock('@/hooks/useTodayIncome', () => ({
  useTodayIncome: () => mockUseTodayIncome(),
}));

vi.mock('@/hooks/useReportSummary', () => ({
  useReportSummary: (from: string, to: string) => mockUseReportSummary(from, to),
}));

function renderHomePage() {
  return render(
    <MemoryRouter initialEntries={['/home']}>
      <HomePage />
    </MemoryRouter>
  );
}

describe('M10 Home Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseAuthStore.mockReturnValue({
      account: { id: '1', phoneNumber: '+251911223344', shopName: 'Abebe Kiosk' },
    });
    mockUseTodayIncome.mockReturnValue({
      data: null,
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });
    mockUseReportSummary.mockReturnValue({
      data: {
        totalIncome: 12500,
        totalBusinessExpenses: 3400,
        totalPersonalDraws: 1000,
        totalFundingIn: 0,
        totalFundingOut: 0,
        totalOwedByCustomers: 4800,
      },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });
  });

  it('is titled with the name of the shop', () => {
    mockUseAuthStore.mockReturnValue({
      account: { id: '1', phoneNumber: '+251911223344', shopName: 'Abebe Kiosk' },
    });
    renderHomePage();
    expect(screen.getByRole('heading', { level: 1, name: 'Abebe Kiosk' })).toBeInTheDocument();
  });

  it('is titled Home when the shop has no name', () => {
    mockUseAuthStore.mockReturnValue({
      account: { id: '1', phoneNumber: '+251911223344', shopName: null },
    });
    renderHomePage();
    expect(screen.getByRole('heading', { level: 1, name: 'Home' })).toBeInTheDocument();
  });

  it('renders not-entered income card with add button when today income is null', () => {
    mockUseTodayIncome.mockReturnValue({
      data: null,
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });
    renderHomePage();
    expect(screen.getByText(/today's income is not entered yet/i)).toBeInTheDocument();
    const addBtn = screen.getByRole('link', { name: /^add today's income$/i });
    expect(addBtn).toBeInTheDocument();
    expect(addBtn).toHaveAttribute('href', '/entries?type=income');
  });

  it('renders entered income card with formatted amount and edit button', () => {
    mockUseTodayIncome.mockReturnValue({
      data: { id: 'inc-1', date: '2026-10-26', amount: 3500, note: null },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });
    renderHomePage();
    expect(screen.getByText(/today's income/i)).toBeInTheDocument();
    expect(screen.getByText(/3,500/)).toBeInTheDocument();
    const editBtn = screen.getByRole('link', { name: /edit/i });
    expect(editBtn).toBeInTheDocument();
    expect(editBtn).toHaveAttribute(
      'href',
      `/entries?type=income&date=${dateUtils.todayLocal()}&edit=inc-1`
    );
  });

  it('renders skeleton when today income is loading', () => {
    mockUseTodayIncome.mockReturnValue({
      data: null,
      isLoading: true,
      isError: false,
      refetch: vi.fn(),
    });
    const { container } = renderHomePage();
    expect(container.querySelector('[data-testid="today-income-skeleton"]')).toBeInTheDocument();
  });

  it('renders error state with retry when today income query fails', () => {
    const refetch = vi.fn();
    mockUseTodayIncome.mockReturnValue({
      data: null,
      isLoading: false,
      isError: true,
      refetch,
    });
    renderHomePage();
    const retryBtn = screen.getByRole('button', { name: /try again/i });
    fireEvent.click(retryBtn);
    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it('renders the figures of this week as rows with formatted values and correct week dates', () => {
    renderHomePage();
    const today = dateUtils.todayLocal();
    const startWeek = dateUtils.startOfWeek(today);

    expect(mockUseReportSummary).toHaveBeenCalledWith(startWeek, today);
    expect(screen.getByRole('heading', { name: 'This week' })).toBeInTheDocument();
    expect(screen.getByText(/12,500/)).toBeInTheDocument();
    expect(screen.getByText('Shop expenses')).toBeInTheDocument();
    expect(screen.getByText(/3,400/)).toBeInTheDocument();
    expect(screen.getByText('Owed to you')).toBeInTheDocument();
    expect(screen.getByText(/4,800/)).toBeInTheDocument();
  });

  it('leads from what customers owe to the debts page', () => {
    renderHomePage();
    expect(screen.getByRole('link', { name: /owed to you.*4,800/i })).toHaveAttribute(
      'href',
      '/debts'
    );
  });

  it('explains an empty week instead of showing zeros', () => {
    mockUseReportSummary.mockReturnValue({
      data: {
        totalIncome: 0,
        totalBusinessExpenses: 0,
        totalPersonalDraws: 0,
        totalFundingIn: 0,
        totalFundingOut: 0,
        totalOwedByCustomers: 0,
      },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });
    renderHomePage();
    expect(screen.getByText(/no income or expense recorded this week yet/i)).toBeInTheDocument();
    expect(screen.getByText(/no customer owes you now/i)).toBeInTheDocument();
  });

  it('opened offline, never claims that income is missing', () => {
    mockUseTodayIncome.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });
    renderHomePage();
    expect(screen.queryByText(/not entered yet/i)).toBeNull();
    expect(screen.getByText(/when you are back online/i)).toBeInTheDocument();
  });

  it('shows what customers owe without a minus sign', () => {
    renderHomePage();
    const owed = screen.getByText(/4,800/);
    expect(owed.textContent).not.toMatch(/[-−]/);
  });
});
