import { create } from 'zustand';
import type { AuthStatus } from '../types/auth.types';
interface AuthState {
  accessToken: string | null;
  status: AuthStatus;
  revision: number;
  setSession: (token: string) => void;
  clearSession: () => void;
  setStatus: (status: AuthStatus) => void;
}
// Token chỉ lưu trong RAM; hồ sơ do React Query quản lý.
export const useAuthStore = create<AuthState>()((set) => ({
  accessToken: null,
  status: 'loading',
  revision: 0,
  setSession: (accessToken) => set({ accessToken, status: 'authenticated' }),
  clearSession: () =>
    set((state) => ({
      accessToken: null,
      status: 'guest',
      revision: state.revision + 1,
    })),
  setStatus: (status) => set({ status }),
}));
