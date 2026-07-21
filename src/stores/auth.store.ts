import { create } from 'zustand';
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware';
import type { UserInfo } from '@/types/auth';

interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

/**
 * Returns the storage backend based on rememberMe preference.
 * localStorage — persists across browser sessions (remember me checked)
 * sessionStorage — cleared when tab closes (remember me unchecked)
 */
function getTokenStorage(): Storage {
  if (typeof window === 'undefined') return null as unknown as Storage;
  const rememberMe = window.localStorage.getItem('rememberMe') !== 'false';
  return rememberMe ? window.localStorage : window.sessionStorage;
}

/**
 * Custom state storage that dynamically selects localStorage or sessionStorage
 * based on the rememberMe flag stored in localStorage.
 */
const dynamicStorage: StateStorage = {
  getItem: (name: string) => {
    try {
      // Always try localStorage first (for persist rehydration)
      const ls = window.localStorage.getItem(name);
      if (ls) return ls;
      // Fall back to sessionStorage
      return window.sessionStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name: string, value: string) => {
    try {
      const rememberMe = window.localStorage.getItem('rememberMe') !== 'false';
      if (rememberMe) {
        window.localStorage.setItem(name, value);
        window.sessionStorage.removeItem(name); // Clear stale data from other storage
      } else {
        window.sessionStorage.setItem(name, value);
        window.localStorage.removeItem(name); // Clear stale data from other storage
      }
    } catch {
      // Storage full or unavailable - ignore
    }
  },
  removeItem: (name: string) => {
    try {
      window.localStorage.removeItem(name);
      window.sessionStorage.removeItem(name);
    } catch {
      // Ignore
    }
  },
};

interface AuthState {
  // State
  user: UserInfo | null;
  tokens: AuthTokens | null;
  isAuthenticated: boolean;
  rememberMe: boolean;
  _hasHydrated: boolean;

  // Actions
  setAuth: (user: UserInfo, tokens: AuthTokens, rememberMe?: boolean) => void;
  clearAuth: () => void;
  updateUser: (user: Partial<UserInfo>) => void;
  updateTokens: (tokens: AuthTokens) => void;
  setRememberMe: (remember: boolean) => void;
  setHasHydrated: (v: boolean) => void;
  hasRole: (role: string) => boolean;
  hasAnyRole: (roles: string[]) => boolean;
  isAdmin: () => boolean;
}

/**
 * Auth store with persistence
 * Manages authentication state across the application
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      tokens: null,
      isAuthenticated: false,
      rememberMe: true,
      _hasHydrated: false,

      setHasHydrated: (v: boolean) => set({ _hasHydrated: v }),

      setAuth: (user, tokens, rememberMe?: boolean) => {
        const rm = rememberMe ?? get().rememberMe;
        if (typeof window !== 'undefined') {
          const storage = rm ? window.localStorage : window.sessionStorage;
          const otherStorage = rm ? window.sessionStorage : window.localStorage;
          storage.setItem('accessToken', tokens.accessToken);
          storage.setItem('refreshToken', tokens.refreshToken);
          otherStorage.removeItem('accessToken');
          otherStorage.removeItem('refreshToken');
          window.localStorage.setItem('rememberMe', String(rm));
        }
        set({
          user,
          tokens,
          isAuthenticated: true,
          rememberMe: rm,
        });
      },

      clearAuth: () => {
        if (typeof window !== 'undefined') {
          window.localStorage.removeItem('accessToken');
          window.localStorage.removeItem('refreshToken');
          window.sessionStorage.removeItem('accessToken');
          window.sessionStorage.removeItem('refreshToken');
        }
        set({
          user: null,
          tokens: null,
          isAuthenticated: false,
        });
      },

      updateUser: (updates) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...updates } : null,
        })),

      updateTokens: (tokens) => {
        const storage = getTokenStorage();
        if (typeof window !== 'undefined' && storage) {
          storage.setItem('accessToken', tokens.accessToken);
          storage.setItem('refreshToken', tokens.refreshToken);
        }
        set({ tokens });
      },

      setRememberMe: (remember: boolean) => {
        if (typeof window !== 'undefined') {
          window.localStorage.setItem('rememberMe', String(remember));
        }
        set({ rememberMe: remember });
      },

      hasRole: (role: string) => {
        const { user } = get();
        if (!user) return false;
        return user.roles.includes(role) || user.roles.includes('super_admin');
      },

      hasAnyRole: (roles: string[]) => {
        const { user } = get();
        if (!user) return false;
        return roles.some((role) => user.roles.includes(role)) || user.roles.includes('super_admin');
      },

      isAdmin: () => {
        const { user } = get();
        if (!user) return false;
        return user.roles.includes('admin') || user.roles.includes('super_admin');
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => dynamicStorage),
      partialize: (state) => ({
        user: state.user,
        tokens: state.tokens,
        isAuthenticated: state.isAuthenticated,
        rememberMe: state.rememberMe,
      }),
      onRehydrateStorage: () => {
        return (_state, _error) => {
          useAuthStore.setState({ _hasHydrated: true });
        };
      },
    }
  )
);
