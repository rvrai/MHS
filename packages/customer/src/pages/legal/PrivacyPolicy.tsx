import { LegalLayout } from '../../components/legal/LegalLayout';
import { usePageTitle, useDocumentMeta } from '@mhs/shared';

export default function PrivacyPolicy() {
  usePageTitle('Privacy Policy');
  useDocumentMeta({
    title: 'Privacy Policy',
    description: 'How MHS collects, uses, protects and shares your personal and health data.',
    path: '/privacy',
  });

  return (
    <LegalLayout title="Privacy Policy" updated="2026-10-17">
      <section>
        <h2 className="text-xl font-semibold text-white mb-2">1. Introduction</h2>
        <p>
          This Privacy Policy explains how MHS ("we", "our", "us") collects, uses, discloses and
          safeguards personal and health information when you use the patient portal. We are
          committed to protecting your privacy in accordance with applicable data-protection laws,
          including the Digital Personal Data Protection Act, 2023 (India).
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-2">2. Data We Collect</h2>
        <ul className="list-disc pl-6 space-y-1">
          <li><strong>Identity data</strong>: name, date of birth, gender, contact number/email (only what is needed for your care).</li>
          <li><strong>Health data</strong>: appointments, medical history, reports, prescriptions and bills.</li>
          <li><strong>Technical data</strong>: essential cookies required to keep you signed in.</li>
        </ul>
        <p className="mt-3">
          We collect the minimum data necessary to provide our services. We do not collect data
          that is not required, and we do not sell your personal information.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-2">3. How We Use Your Data</h2>
        <ul className="list-disc pl-6 space-y-1">
          <li>To provide and manage your appointments, records, reports and billing.</li>
          <li>To respond to your enquiries and messages.</li>
          <li>To meet legal and regulatory obligations.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-2">4. Legal Basis</h2>
        <p>
          We process your data based on your explicit consent (which you provide when using our
          forms), the performance of a contract (providing healthcare services), and our legal
          obligations.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-2">5. Data Sharing</h2>
        <p>
          We only share your data with the hospital organisation providing your care and with
          service providers who assist us (e.g., SMS/email delivery). We do not sell your data to
          third parties.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-2">6. Data Retention</h2>
        <p>
          We retain your records only for as long as required by law and clinical best practice.
          You may request a copy or deletion of your data at any time.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-2">7. Your Rights</h2>
        <p>
          You have the right to access, correct, export, and request deletion of your personal
          data, and to withdraw consent at any time. Contact us at the details below.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-2">8. Contact</h2>
        <p>
          For privacy enquiries, email <a className="text-blue-400 underline" href="mailto:support@mhs.example.com">support@mhs.example.com</a>.
        </p>
      </section>
    </LegalLayout>
  );
}
