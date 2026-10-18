import { LegalLayout } from '../../components/legal/LegalLayout';
import { usePageTitle, useDocumentMeta } from '@mhs/shared';

export default function TermsOfService() {
  usePageTitle('Terms of Service');
  useDocumentMeta({
    title: 'Terms of Service',
    description: 'The terms governing your use of the MHS patient portal.',
    path: '/terms',
  });

  return (
    <LegalLayout title="Terms of Service" updated="2026-10-17">
      <section>
        <h2 className="text-xl font-semibold text-white mb-2">1. Acceptance</h2>
        <p>
          By accessing or using the MHS patient portal, you agree to be bound by these Terms of
          Service. If you do not agree, please do not use the portal.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-2">2. Services</h2>
        <p>
          MHS provides a patient portal for viewing appointments, medical reports, bills, family
          records and referrals. It does not provide medical diagnosis or emergency services. For
          emergencies, contact your hospital or local emergency services immediately.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-2">3. User Accounts</h2>
        <p>
          You are responsible for maintaining the confidentiality of your login credentials and for
          all activity under your account. You must provide accurate information and keep it up to
          date.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-2">4. Acceptable Use</h2>
        <p>
          You agree not to misuse the portal, attempt unauthorised access, interfere with its
          operation, or use it for any unlawful purpose.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-2">5. Intellectual Property</h2>
        <p>
          All content and software on the portal is owned by or licensed to MHS and is protected by
          applicable intellectual-property laws.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-2">6. Limitation of Liability</h2>
        <p>
          MHS provides the portal on an "as is" basis. To the maximum extent permitted by law, MHS
          is not liable for indirect or consequential damages arising from use of the portal.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-2">7. Termination</h2>
        <p>
          We may suspend or terminate access for violations of these terms or for security reasons.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-2">8. Governing Law</h2>
        <p>
          These terms are governed by the laws of India.
        </p>
      </section>
    </LegalLayout>
  );
}
