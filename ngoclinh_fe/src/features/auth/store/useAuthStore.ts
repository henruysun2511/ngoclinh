import { create } from 'zustand';
import type { AuthStatus } from '../types/auth.types';
interface AuthState {
  accessToken: string | null;
  status: AuthStatus;
  revision: number;
  accountLocked: boolean;
  lockReason: string | null;
  setSession: (token: string) => void;
  clearSession: () => void;
  setStatus: (status: AuthStatus) => void;
  setAccountLocked: (locked: boolean, reason?: string | null) => void;
}
// Token chỉ lưu trong RAM; hồ sơ do React Query quản lý.
export const useAuthStore = create<AuthState>()((set) => ({
  accessToken: null,
  status: 'loading',
  revision: 0,
  accountLocked: false,
  lockReason: null,
  setSession: (accessToken) =>
    set({
      accessToken,
      status: 'authenticated',
      accountLocked: false,
      lockReason: null,
    }),
  clearSession: () =>
    set((state) => ({
      accessToken: null,
      status: 'guest',
      revision: state.revision + 1,
      accountLocked: false,
      lockReason: null,
    })),
  setStatus: (status) => set({ status }),
  setAccountLocked: (accountLocked, reason = null) =>
    set({ accountLocked, lockReason: reason ?? null }),
}));
