import { create } from 'zustand';
import type { AuthUser } from '@/types/auth.types';
import type { PermissionKey } from '@/constants/permissions';

interface AuthState {
  accessToken: string | null;
  user: AuthUser | null;
  isHydrating: boolean;
  isAuthenticated: boolean;
  setSession: (accessToken: string, user: AuthUser) => void;
  clearSession: () => void;
  setHydrating: (value: boolean) => void;
  hasPermission: (permission: PermissionKey) => boolean;
  hasAnyPermission: (permissions: PermissionKey[]) => boolean;
}

/** Non-secret marker that this browser has signed in before. Lets a signed-out visitor skip the
 *  session-restore request (which can take ~30s when the API host is asleep). */
const SESSION_HINT_KEY = 'dpa_session';
export const sessionHint = {
  has: () => {
    try {
      return localStorage.getItem(SESSION_HINT_KEY) === '1';
    } catch {
      return true; // storage blocked: fall back to always trying to restore
    }
  },
  set: () => {
    try {
      localStorage.setItem(SESSION_HINT_KEY, '1');
    } catch {}
  },
  clear: () => {
    try {
      localStorage.removeItem(SESSION_HINT_KEY);
    } catch {}
  },
};

export const useAuthStore = create<AuthState>((set, get) => ({
  accessToken: null,
  user: null,
  isHydrating: true,
  isAuthenticated: false,
  setSession: (accessToken, user) => {
    sessionHint.set();
    set({ accessToken, user, isAuthenticated: true, isHydrating: false });
  },
  clearSession: () => {
    sessionHint.clear();
    set({ accessToken: null, user: null, isAuthenticated: false, isHydrating: false });
  },
  setHydrating: (value) => set({ isHydrating: value }),
  hasPermission: (permission) => {
    const { user } = get();
    if (!user) return false;
    if (user.roleName === 'OWNER') return true;
    return user.permissions.includes(permission);
  },
  hasAnyPermission: (permissions) => {
    const { user } = get();
    if (!user) return false;
    if (user.roleName === 'OWNER') return true;
    return permissions.some((p) => user.permissions.includes(p));
  },
}));

/** Non-hook accessor for use outside React components (e.g. the axios interceptor). */
export const authStore = {
  getAccessToken: () => useAuthStore.getState().accessToken,
  setSession: useAuthStore.getState().setSession,
  clearSession: useAuthStore.getState().clearSession,
};
