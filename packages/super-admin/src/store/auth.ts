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
  const token = localStorage.getItem('sa_token');
  if (token && !isTokenExpired(token)) return token;
  localStorage.removeItem('sa_token');
  return null;
}

interface AuthState {
  token: string | null;
  user: { userId: string; userType: string } | null;
  loading: boolean;
  error: string | null;
  login: (userId: string, password: string) => Promise<void>;
  logout: () => void;
  checkSession: () => boolean;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  token: getStoredToken(),
  user: null,
  loading: false,
  error: null,

  login: async (userId, password) => {
    set({ loading: true, error: null });
    try {
      const { data } = await apiClient.post('/auth/login', { userId, password });
      const { token, user } = data.data;
      localStorage.setItem('sa_token', token);
      set({ token, user, loading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.error?.message || 'Login failed', loading: false });
    }
  },

  logout: () => {
    localStorage.removeItem('sa_token');
    set({ token: null, user: null });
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
