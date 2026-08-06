import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '../types';
import type { AuthTokens } from '../services/authApi';

interface AuthState {
  user: User | null;
  tokens: AuthTokens | null;
  setUser: (user: User | null) => void;
  setTokens: (tokens: AuthTokens | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      tokens: null,
      setUser: (user) => set({ user }),
      setTokens: (tokens) => set({ tokens }),
      logout: () => set({ user: null, tokens: null }),
    }),
    { name: 'skillproof-auth' },
  ),
);
