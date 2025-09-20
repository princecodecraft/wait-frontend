import { create } from 'zustand';
import type { AuthUser } from '@/types/roles.enum';

type AuthState = {
  user: AuthUser | null;
  loading: boolean;
  setUser: (u: AuthUser | null) => void;
  setLoading: (v: boolean) => void;
  reset: () => void;
};

export const useAuthStore = create<AuthState>(set => ({
  user: null,
  loading: true,
  setUser: u => set({ user: u }),
  setLoading: v => set({ loading: v }),
  reset: () => set({ user: null, loading: false }),
}));
