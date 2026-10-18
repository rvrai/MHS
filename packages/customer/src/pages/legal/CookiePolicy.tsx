import { LegalLayout } from '../../components/legal/LegalLayout';
import { usePageTitle, useDocumentMeta } from '@mhs/shared';

export default function CookiePolicy() {
  usePageTitle('Cookie Policy');
  useDocumentMeta({
    title: 'Cookie Policy',
    description: 'How MHS uses cookies and similar technologies, and how you can manage them.',
    path: '/cookies',
  });

  return (
    <LegalLayout title="Cookie Policy" updated="2026-10-17">
      <section>
        <h2 className="text-xl font-semibold text-white mb-2">1. What Are Cookies</h2>
        <p>
          Cookies are small text files stored on your device to remember preferences and keep you
          signed in. MHS uses a minimal set of cookies and local storage.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-2">2. Essential Cookies</h2>
        <p>
          We use an essential session token (stored locally) to keep you authenticated after OTP
          login. These are required for the portal to function and cannot be disabled.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-2">3. Optional Cookies &amp; Analytics</h2>
        <p>
          We do not load any analytics or advertising trackers without your explicit consent. If you
          consent, we may enable anonymised analytics to improve the service. You can withdraw this
          consent at any time.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-2">4. Managing Cookies</h2>
        <p>
          You can manage your preference via the cookie banner, or clear cookies through your
          browser settings. Declining optional cookies will not affect core functionality.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-2">5. Contact</h2>
        <p>
          Questions? Email{' '}
          <a className="text-blue-400 underline" href="mailto:support@mhs.example.com">support@mhs.example.com</a>.
        </p>
      </section>
    </LegalLayout>
  );
}
