import { useConsentStore } from '@mhs/shared';

/**
 * CookieConsentBanner — accessible consent prompt shown until the visitor
 * makes an explicit choice. No analytics/tracking is loaded without consent,
 * and no optional storage is written without at least "essential" consent.
 */
export function CookieConsentBanner() {
  const consent = useConsentStore((s) => s.consent);
  const setConsent = useConsentStore((s) => s.setConsent);

  if (consent !== null) return null;

  return (
    <div role="dialog" aria-label="Cookie consent" className="fixed bottom-0 inset-x-0 z-50 p-4">
      <div className="mx-auto max-w-4xl rounded-2xl border border-gray-700 bg-gray-900/95 p-5 shadow-2xl">
        <h2 className="text-base font-semibold text-white">We value your privacy</h2>
        <p className="mt-2 text-sm text-gray-400">
          We use only essential cookies to keep you signed in. Optional analytics are never enabled
          without your consent. Read our{' '}
          <a href="/cookies" className="text-blue-400 underline">Cookie Policy</a> and{' '}
          <a href="/privacy" className="text-blue-400 underline">Privacy Policy</a>.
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
            className="px-4 py-2 rounded-lg border border-gray-700 text-gray-300 text-sm font-medium hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-accent/40"
          >
            Essential only
          </button>
          <button
            type="button"
            onClick={() => setConsent('declined')}
            className="px-4 py-2 rounded-lg text-gray-500 text-sm hover:text-gray-300 focus:outline-none focus:ring-2 focus:ring-accent/40"
          >
            Decline
          </button>
        </div>
      </div>
    </div>
  );
}
