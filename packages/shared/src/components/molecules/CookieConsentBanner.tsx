import { useConsentStore } from '../../store/consent';

/**
 * CookieConsentBanner — accessible consent prompt shown until the visitor
 * makes an explicit choice (all / essential only / decline).
 *
 * No tracking is loaded and no optional storage is written without consent.
 * Essential-only still allows JWT-based login to function.
 */
export function CookieConsentBanner() {
  const consent = useConsentStore((s) => s.consent);
  const setConsent = useConsentStore((s) => s.setConsent);

  if (consent !== null) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      className="fixed bottom-0 inset-x-0 z-50 p-4"
    >
      <div className="mx-auto max-w-4xl rounded-2xl border border-glass-border bg-bg-surface/95 backdrop-blur-lg p-5 shadow-glass-xl animate-slide-up">
        <h2 className="text-base font-semibold text-white">We value your privacy</h2>
        <p className="mt-2 text-sm text-text-secondary">
          We use only essential cookies to keep you signed in. Optional analytics are
          never enabled without your consent. Read our{' '}
          <a href="/cookies" className="text-text-link hover:text-text-link-hover underline">
            Cookie Policy
          </a>{' '}
          and{' '}
          <a href="/privacy" className="text-text-link hover:text-text-link-hover underline">
            Privacy Policy
          </a>
          .
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setConsent('all')}
            className="px-4 py-2 rounded-lg bg-accent text-white text-sm font-medium hover:bg-cyan-600 focus:outline-none focus:ring-2 focus:ring-accent/40"
          >
            Accept all
          </button>
          <button
            type="button"
            onClick={() => setConsent('essential')}
            className="px-4 py-2 rounded-lg border border-glass-border text-text-secondary text-sm font-medium hover:bg-glass-light focus:outline-none focus:ring-2 focus:ring-accent/40"
          >
            Essential only
          </button>
          <button
            type="button"
            onClick={() => setConsent('declined')}
            className="px-4 py-2 rounded-lg text-text-tertiary text-sm hover:text-text-secondary focus:outline-none focus:ring-2 focus:ring-accent/40"
          >
            Decline
          </button>
        </div>
      </div>
    </div>
  );
}
