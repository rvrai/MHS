import { create } from 'zustand';

/**
 * Cookie consent store.
 *
 * Persists the visitor's consent choice in localStorage (the ONLY client-side
 * storage we use for preferences). No analytics/tracking scripts are loaded
 * without "all" consent, and no functional storage is written without at least
 * "essential" consent — satisfying "add a cookie consent banner" and
 * "don't collect unnecessary data".
 */

export type ConsentValue = 'all' | 'essential' | 'declined' | null;

const STORAGE_KEY = 'mhs_cookie_consent';

function readStored(): ConsentValue {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw === 'all' || raw === 'essential' || raw === 'declined' ? raw : null;
  } catch {
    return null;
  }
}

interface ConsentState {
  consent: ConsentValue;
  setConsent: (value: ConsentValue) => void;
}

export const useConsentStore = create<ConsentState>((set) => ({
  consent: readStored(),
  setConsent: (value) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, value);
    } catch {
      /* storage may be unavailable — consent is still honored in-memory */
    }
    set({ consent: value });
  },
}));

/** Whether the given consent level has been granted (essential ⇒ essential or all). */
export function hasConsent(level: 'essential' | 'all'): boolean {
  const consent = useConsentStore.getState().consent;
  if (level === 'essential') return consent === 'essential' || consent === 'all';
  return consent === 'all';
}

export { STORAGE_KEY };
