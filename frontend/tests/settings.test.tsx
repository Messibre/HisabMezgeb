import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import api from '@/lib/axios';
import i18n from '@/lib/i18n';
import LoginPage from '@/pages/auth/LoginPage';
import { useAuthNoticeStore } from '@/pages/auth/authNotice.store';
import SettingsPage from '@/pages/settings/SettingsPage';
import { useAuthStore } from '@/store/auth.store';
import { useCalendarStore } from '@/store/calendar.store';
import { useThemeStore } from '@/store/theme.store';

vi.mock('@/lib/axios', () => ({
  default: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}));

const post = vi.mocked(api.post);
const patch = vi.mocked(api.patch);

function renderSettings() {
  const client = new QueryClient();
  client.setQueryData(['income'], [{ amount: 500 }]);
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={['/settings']}>
        <Routes>
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/login" element={<LoginPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
  return client;
}

describe('Settings', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.clearAllMocks();
    sessionStorage.clear();
    post.mockResolvedValue({ data: null });
    useAuthStore.setState({
      account: { id: 'a1', phoneNumber: '+251911000006', shopName: 'Selam Shop', createdAt: '' },
      status: 'authenticated',
    });
    useAuthNoticeStore.setState({ notice: null });
    useThemeStore.getState().setMode('light');
    useCalendarStore.setState({ choice: 'gregorian' });
  });

  it('shows whose book this is', () => {
    renderSettings();
    expect(screen.getByText('Selam Shop')).toBeInTheDocument();
    expect(screen.getByText('0911 00 00 06')).toBeInTheDocument();
  });

  it('applies theme, calendar and language at once', async () => {
    renderSettings();
    fireEvent.click(screen.getByRole('radio', { name: 'Dark' }));
    expect(document.documentElement).toHaveClass('dark');
    fireEvent.click(screen.getByRole('radio', { name: /ethiopian/i }));
    expect(useCalendarStore.getState().choice).toBe('ethiopian');
    fireEvent.click(screen.getByRole('radio', { name: 'አማርኛ' }));
    expect(await screen.findByRole('heading', { name: 'ቅንብሮች' })).toBeInTheDocument();
    expect(i18n.language).toBe('am');
  });

  it('logs out only after asking, and leaves no records or drafts on the phone', async () => {
    sessionStorage.setItem('hisab-draft:income', '{"amount":"500"}');
    const client = renderSettings();
    fireEvent.click(screen.getByRole('button', { name: /log out/i }));
    const dialog = await screen.findByRole('alertdialog');
    expect(dialog).toHaveTextContent(/everything you saved is kept/i);
    expect(dialog).toHaveTextContent(/typed but did not save will be lost/i);
    expect(post).not.toHaveBeenCalled();

    fireEvent.click(within(dialog).getByRole('button', { name: /log out/i }));
    expect(await screen.findByText(/you are logged out\. everything/i)).toBeInTheDocument();
    expect(post).toHaveBeenCalledWith('/auth/logout');
    expect(client.getQueryCache().getAll()).toHaveLength(0);
    expect(sessionStorage.getItem('hisab-draft:income')).toBeNull();
    expect(useAuthStore.getState().account).toBeNull();
  });

  it('offline logout warns first and says afterwards that internet is needed', async () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    post.mockRejectedValue(new Error('Network Error'));
    renderSettings();
    fireEvent.click(screen.getByRole('button', { name: /log out/i }));
    const dialog = await screen.findByRole('alertdialog');
    expect(dialog).toHaveTextContent(/cannot log in until it is back/i);
    fireEvent.click(within(dialog).getByRole('button', { name: /log out/i }));
    expect(await screen.findByText(/logged out on this phone/i)).toBeInTheDocument();
  });

  async function submitPasswordChange() {
    fireEvent.click(screen.getByRole('button', { name: /change password/i }));
    const sheet = await screen.findByRole('dialog');
    fireEvent.change(within(sheet).getByLabelText(/current password/i), {
      target: { value: 'oldpass12' },
    });
    fireEvent.change(within(sheet).getByLabelText(/new password/i), {
      target: { value: 'newpass12' },
    });
    fireEvent.click(within(sheet).getByRole('button', { name: /change password/i }));
    return sheet;
  }

  it('changes the password, then asks to log in with the new one', async () => {
    patch.mockResolvedValue({ data: null });
    renderSettings();
    await submitPasswordChange();
    expect(await screen.findByText(/log in with the new password/i)).toBeInTheDocument();
    expect(patch).toHaveBeenCalledWith('/auth/password', {
      currentPassword: 'oldpass12',
      newPassword: 'newpass12',
    });
  });

  it('a wrong current password is said at that field and nobody is logged out', async () => {
    patch.mockRejectedValue({ response: { status: 401, data: { code: 'INVALID_CREDENTIALS' } } });
    renderSettings();
    const sheet = await submitPasswordChange();
    await waitFor(() =>
      expect(within(sheet).getByLabelText(/current password/i)).toHaveAccessibleDescription(
        /current password is not right/i
      )
    );
    expect(useAuthStore.getState().account).not.toBeNull();
  });
});
