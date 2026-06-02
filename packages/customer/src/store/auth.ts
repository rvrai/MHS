import { create } from 'zustand';

function decodeJwtPayload(token: string): any {
  try { return JSON.parse(atob(token.split('.')[1])); } catch { return null; }
}

function isTokenExpired(token: string): boolean {
  const payload = decodeJwtPayload(token);
  if (!payload?.exp) return false;
  return Date.now() >= payload.exp * 1000;
}

function getStoredToken(): string | null {
  const token = localStorage.getItem('customer_token');
  if (token && !isTokenExpired(token)) return token;
  localStorage.removeItem('customer_token');
  return null;
}

interface AuthState {
  token: string | null;
  user: any | null;
  login: (token: string, user: any) => void;
  logout: () => void;
  checkSession: () => boolean;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  token: getStoredToken(),
  user: null,
  login: (token, user) => {
    localStorage.setItem('customer_token', token);
    set({ token, user });
  },
  logout: () => {
    localStorage.removeItem('customer_token');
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
