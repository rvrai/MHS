import { useEffect } from 'react';
import { applyOrgTheme, loadOrgTheme } from './applyTheme';

/**
 * Applies the org theme on mount and re-applies it once the auth token becomes
 * available (handles the login → redirect flow). Defaults are applied immediately.
 */
export function useOrgTheme(tokenKey: string): void {
  useEffect(() => {
    applyOrgTheme();
    let applied = false;
    const attempt = async () => {
      if (applied) return;
      if (typeof localStorage !== 'undefined' && localStorage.getItem(tokenKey)) {
        applied = true;
        await loadOrgTheme(tokenKey);
      }
    };
    attempt();
    const id = setInterval(attempt, 1500);
    return () => clearInterval(id);
  }, [tokenKey]);
}
