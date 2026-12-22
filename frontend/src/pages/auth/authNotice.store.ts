import { create } from 'zustand';
import { useAuthStore } from '@/store/auth.store';

/** Why he is looking at the login page. Kept in memory only. */
export type AuthNotice = 'expired' | 'loggedOut' | 'loggedOutOffline' | 'passwordChanged';

interface AuthNoticeState {
  notice: AuthNotice | null;
  setNotice: (notice: AuthNotice | null) => void;
}

export const useAuthNoticeStore = create<AuthNoticeState>()((set) => ({
  notice: null,
  setNotice: (notice) => set({ notice }),
}));

// AuthLayout imports this file at start-up, so a session that ends anywhere is noticed.
// Whoever logs out on purpose sets its own notice first.
useAuthStore.subscribe((state, previous) => {
  const { notice, setNotice } = useAuthNoticeStore.getState();
  if (previous.account && !state.account && !notice) setNotice('expired');
  if (state.status === 'authenticated' && previous.status !== 'authenticated') setNotice(null);
});
