import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ReportsPage from '@/pages/reports/ReportsPage';
import CategoryBreakdownList from '@/components/common/CategoryBreakdownList';

const mockUseReportSummary = vi.fn();
const mockUseDebtsPeriodReport = vi.fn();
const mockUseExpenseBreakdown = vi.fn();
const mockExportMutateAsync = vi.fn();

vi.mock('@/hooks/useReportSummary', () => ({
  useReportSummary: (from: string, to: string) => mockUseReportSummary(from, to),
}));

vi.mock('@/hooks/useDebtsPeriodReport', () => ({
  useDebtsPeriodReport: (from: string, to: string) => mockUseDebtsPeriodReport(from, to),
}));

vi.mock('@/hooks/useExpenseBreakdown', () => ({
  useExpenseBreakdown: (from: string, to: string) => mockUseExpenseBreakdown(from, to),
}));

vi.mock('@/hooks/useExportReport', () => ({
  useExportReport: () => ({
    mutateAsync: mockExportMutateAsync,
    isPending: false,
  }),
}));

function renderReportsPage(address = '/reports') {
  return render(
    <MemoryRouter initialEntries={[address]}>
      <ReportsPage />
    </MemoryRouter>
  );
}

describe('Reports Feature & Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockUseReportSummary.mockReturnValue({
      data: {
        totalIncome: 45000,
        totalBusinessExpenses: 12000,
        totalPersonalDraws: 4000,
        totalFundingIn: 5000,
        totalFundingOut: 2000,
        totalOwedByCustomers: 8500,
      },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });

    mockUseDebtsPeriodReport.mockReturnValue({
      data: {
        totalNewlyBorrowed: 6000,
        totalRepaidInPeriod: 3500,
      },
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });

    mockUseExpenseBreakdown.mockReturnValue({
      data: [
        {
          categoryId: 'cat-1',
          categoryName: 'Stock Purchase',
          group: 'business',
          total: 8000,
        },
        {
          categoryId: 'cat-2',
          categoryName: 'House Rent',
          group: 'personal',
          total: 4000,
        },
      ],
      isLoading: false,
      isError: false,
      refetch: vi.fn(),
    });

    mockExportMutateAsync.mockResolvedValue(new Blob(['mock,csv'], { type: 'text/csv' }));
  });

  it('opens the period written in the address', () => {
    renderReportsPage('/reports?period=custom&from=2026-02-01&to=2026-02-10');
    expect(mockUseReportSummary).toHaveBeenCalledWith('2026-02-01', '2026-02-10');
    expect(screen.getByRole('radio', { name: 'Custom range' })).toBeChecked();
  });

  it('leaves out extra money when there was none', () => {
    mockUseReportSummary.mockReturnValue({
      data: {
        totalIncome: 100,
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
    renderReportsPage();
    expect(screen.queryByRole('heading', { name: 'Funding' })).toBeNull();
  });

  describe('CategoryBreakdownList component', () => {
    it('renders category rows with signed amounts, percentages and their group in words', () => {
      render(
        <CategoryBreakdownList
          items={[
            { categoryId: '1', categoryName: 'Sugar Stock', group: 'business', total: 6000 },
            { categoryId: '2', categoryName: 'Home Electricity', group: 'personal', total: 4000 },
          ]}
          totalExpenses={10000}
        />
      );

      expect(screen.getByText('Sugar Stock')).toBeInTheDocument();
      expect(screen.getByText('−6,000')).toBeInTheDocument();
      expect(screen.getByText('60%')).toBeInTheDocument();

      expect(screen.getByText('Shop')).toBeInTheDocument();

      expect(screen.getByText('Home Electricity')).toBeInTheDocument();
      expect(screen.getByText('4,000')).toBeInTheDocument();
      expect(screen.getByText('40%')).toBeInTheDocument();
      expect(screen.getByText('Personal and family')).toBeInTheDocument();
    });

    it('shows empty fallback if no items or all totals are zero', () => {
      render(<CategoryBreakdownList items={[]} />);
      expect(screen.getByText(/no expenses recorded/i)).toBeInTheDocument();
    });
  });

  describe('ReportsPage layout and data presentation', () => {
    it('renders the reports header and period picker options', () => {
      renderReportsPage();
      expect(screen.getByRole('heading', { level: 1, name: 'Reports' })).toBeInTheDocument();
      expect(screen.getByRole('radio', { name: 'Today' })).toBeInTheDocument();
      expect(screen.getByRole('radio', { name: 'This Week' })).toBeInTheDocument();
      expect(screen.getByRole('radio', { name: 'This Month' })).toBeInTheDocument();
      expect(screen.getByRole('radio', { name: 'Custom range' })).toBeInTheDocument();
    });

    it('displays income and spending rows with formatted amounts', () => {
      renderReportsPage();
      expect(screen.getByText('Total income')).toBeInTheDocument();
      expect(screen.getByText(/45,000/)).toBeInTheDocument();

      expect(screen.getByText('Shop expenses')).toBeInTheDocument();
      expect(screen.getByText(/12,000/)).toBeInTheDocument();

      expect(screen.getByText('Personal and family spending')).toBeInTheDocument();
      expect(screen.getAllByText(/4,000/).length).toBeGreaterThanOrEqual(1);

      expect(screen.getByText('Owed to you')).toBeInTheDocument();
      expect(screen.getByText(/8,500/).textContent).not.toMatch(/[-−]/);
    });

    it('displays debt activity for the period', () => {
      renderReportsPage();
      expect(screen.getByText('Customer debts')).toBeInTheDocument();
      expect(screen.getByText('Borrowed in this period')).toBeInTheDocument();
      expect(screen.getByText(/6,000/)).toBeInTheDocument();
      // Repaid debt is not income, so it carries no plus.
      expect(screen.getByText(/3,500/).textContent).not.toContain('+');
    });

    it('shows loading skeleton when query is in flight', () => {
      mockUseReportSummary.mockReturnValue({
        data: null,
        isLoading: true,
        isError: false,
        refetch: vi.fn(),
      });

      renderReportsPage();
      expect(screen.getByTestId('reports-skeleton')).toBeInTheDocument();
    });

    it('shows error state when query fails and allows retry', () => {
      const refetchFn = vi.fn();
      mockUseReportSummary.mockReturnValue({
        data: null,
        isLoading: false,
        isError: true,
        refetch: refetchFn,
      });

      renderReportsPage();
      const retryBtn = screen.getByRole('button', { name: /try again/i });
      expect(retryBtn).toBeInTheDocument();

      fireEvent.click(retryBtn);
      expect(refetchFn).toHaveBeenCalled();
    });

    it('opens Export BottomSheet when Export button is clicked', async () => {
      renderReportsPage();
      const exportBtn = screen.getByRole('button', { name: /export/i });
      fireEvent.click(exportBtn);

      expect(screen.getByText(/export report/i)).toBeInTheDocument();
    });

    it('supports switching to custom period and selecting dates', () => {
      renderReportsPage();
      const customBtn = screen.getByRole('radio', { name: 'Custom range' });
      fireEvent.click(customBtn);

      const fromGroup = screen.getByRole('group', { name: 'From' });
      const toGroup = screen.getByRole('group', { name: 'To' });
      expect(fromGroup).toBeInTheDocument();
      expect(toGroup).toBeInTheDocument();

      // Each is a Day / Month / Year picker; choosing day 1 moves the start of the range.
      const fromDay = within(fromGroup).getByLabelText('Day') as HTMLSelectElement;
      fireEvent.change(fromDay, { target: { value: '1' } });
      expect(fromDay.value).toBe('1');
    });

    it('explains a range that ends before it starts and does not load it', () => {
      renderReportsPage();
      fireEvent.click(screen.getByRole('radio', { name: 'Custom range' }));
      const toYear = within(screen.getByRole('group', { name: 'To' })).getByLabelText(
        'Year'
      ) as HTMLSelectElement;
      fireEvent.change(toYear, { target: { value: String(Number(toYear.value) - 2) } });
      mockUseReportSummary.mockClear();
      fireEvent.click(screen.getByRole('button', { name: 'Show' }));

      expect(screen.getByRole('alert')).toHaveTextContent(/cannot be after/i);
      expect(mockUseReportSummary).not.toHaveBeenCalled();
    });

    it('explains why a period longer than a year cannot be downloaded', () => {
      renderReportsPage();
      fireEvent.click(screen.getByRole('radio', { name: 'Custom range' }));
      const fromYear = within(screen.getByRole('group', { name: 'From' })).getByLabelText(
        'Year'
      ) as HTMLSelectElement;
      fireEvent.change(fromYear, { target: { value: String(Number(fromYear.value) - 2) } });
      fireEvent.click(screen.getByRole('button', { name: 'Show' }));

      const download = screen.getByText('Export').closest('button');
      expect(download).toBeDisabled();
      expect(download).toHaveAccessibleDescription(/one year or less/i);
    });

    it('says what to do when nothing was recorded, and still shows what is owed', () => {
      mockUseReportSummary.mockReturnValue({
        data: {
          totalIncome: 0,
          totalBusinessExpenses: 0,
          totalPersonalDraws: 0,
          totalFundingIn: 0,
          totalFundingOut: 0,
          totalOwedByCustomers: 8500,
        },
        isLoading: false,
        isError: false,
        refetch: vi.fn(),
      });
      mockUseDebtsPeriodReport.mockReturnValue({
        data: { totalNewlyBorrowed: 0, totalRepaidInPeriod: 0 },
        isLoading: false,
        isError: false,
        refetch: vi.fn(),
      });
      renderReportsPage();
      const notice = screen.getByTestId('reports-empty-notice');
      expect(within(notice).getByRole('link')).toHaveAttribute('href', '/entries');
      expect(screen.getByText(/8,500/)).toBeInTheDocument();
    });
  });
});
