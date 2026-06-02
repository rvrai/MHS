import { create } from 'zustand';
import apiClient from '../api/client';

function decodeJwtPayload(token: string): any {
  try { return JSON.parse(atob(token.split('.')[1])); } catch { return null; }
}

function isTokenExpired(token: string): boolean {
  const payload = decodeJwtPayload(token);
  if (!payload?.exp) return false;
  return Date.now() >= payload.exp * 1000;
}

function getStoredToken(): string | null {
  const token = localStorage.getItem('admin_token');
  if (token && !isTokenExpired(token)) return token;
  localStorage.removeItem('admin_token');
  return null;
}

interface AuthState {
  token: string | null;
  user: { userId: string; userType: string } | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  checkSession: () => boolean;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  token: getStoredToken(),
  user: null,
  loading: false,
  error: null,

  login: async (email: string, password: string) => {
    set({ loading: true, error: null });
    try {
      const res = await apiClient.post('/auth/login', { email, password });
      const token = res.data.data.token;
      localStorage.setItem('admin_token', token);
      set({
        token,
        user: res.data.data.user || null,
        loading: false,
        error: null,
      });
    } catch (err: any) {
      set({
        loading: false,
        error: err.response?.data?.error?.message || 'Login failed',
      });
      throw err;
    }
  },

  logout: () => {
    localStorage.removeItem('admin_token');
    set({ token: null, user: null, error: null });
  },

  checkSession: () => {
    const token = get().token;
    if (!token) return false;
    if (isTokenExpired(token)) {
      get().logout();
      return false;
    }
    return true;
  },
}));
