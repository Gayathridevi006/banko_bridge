import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, Toast, ToastType } from '@/types';

// ── Auth Store (persisted to localStorage) ────────────────────────────────────

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, token: string) => void;
  updateUser: (partial: Partial<User>) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      setAuth: (user, token) =>
        set({ user, token, isAuthenticated: true }),

      updateUser: (partial) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...partial } : null,
        })),

      logout: () =>
        set({ user: null, token: null, isAuthenticated: false }),
    }),
    {
      name: 'banko-auth',
      partialize: (state) => ({ user: state.user, token: state.token, isAuthenticated: state.isAuthenticated }),
    }
  )
);

// ── Toast Store ───────────────────────────────────────────────────────────────

interface ToastState {
  toasts: Toast[];
  showToast: (message: string, type?: ToastType) => void;
  removeToast: (id: string) => void;
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],

  showToast: (message, type = 'success') => {
    const id = Math.random().toString(36).slice(2);
    set((state) => ({ toasts: [...state.toasts, { id, message, type }] }));
    // auto-remove after 3.5 seconds
    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
    }, 3500);
  },

  removeToast: (id) =>
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}));

// ── Compare Store ─────────────────────────────────────────────────────────────

interface CompareState {
  compareList: number[];
  addToCompare: (id: number) => boolean; // returns false if max reached
  removeFromCompare: (id: number) => void;
  clearCompare: () => void;
  isInCompare: (id: number) => boolean;
}

const MAX_COMPARE = 3;

export const useCompareStore = create<CompareState>((set, get) => ({
  compareList: [],

  addToCompare: (id) => {
    const { compareList } = get();
    if (compareList.includes(id)) return true;
    if (compareList.length >= MAX_COMPARE) return false;
    set({ compareList: [...compareList, id] });
    return true;
  },

  removeFromCompare: (id) =>
    set((state) => ({ compareList: state.compareList.filter((x) => x !== id) })),

  clearCompare: () => set({ compareList: [] }),

  isInCompare: (id) => get().compareList.includes(id),
}));

// ── Auth Modal Store ──────────────────────────────────────────────────────────

type AuthModalMode = 'login' | 'signup' | null;

interface AuthModalState {
  authModal: AuthModalMode;
  openAuth: (mode: 'login' | 'signup') => void;
  closeAuth: () => void;
}

export const useAuthModalStore = create<AuthModalState>((set) => ({
  authModal: null,
  openAuth: (mode) => set({ authModal: mode }),
  closeAuth: () => set({ authModal: null }),
}));
