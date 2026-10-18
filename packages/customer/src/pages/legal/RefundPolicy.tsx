import { LegalLayout } from '../../components/legal/LegalLayout';
import { usePageTitle, useDocumentMeta } from '@mhs/shared';

export default function RefundPolicy() {
  usePageTitle('Refund Policy');
  useDocumentMeta({
    title: 'Refund Policy',
    description: 'Our refund and cancellation policy for consultation and service fees.',
    path: '/refunds',
  });

  return (
    <LegalLayout title="Refund Policy" updated="2026-10-17">
      <section>
        <h2 className="text-xl font-semibold text-white mb-2">1. Scope</h2>
        <p>
          This policy applies to fees paid for consultation appointments and other billable
          services through the MHS portal. There are no hidden fees — all charges are shown before
          payment.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-2">2. Cancellations</h2>
        <p>
          Appointments cancelled more than 24 hours before the scheduled time are eligible for a
          full refund of any prepaid consultation fee. Cancellations within 24 hours may be subject
          to the hospital's cancellation terms.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-2">3. Eligibility</h2>
        <p>
          Refunds apply where a service was not delivered, was materially different from what was
          agreed, or was cancelled in accordance with this policy.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-2">4. How to Request</h2>
        <p>
          Contact the hospital's billing department or email{' '}
          <a className="text-blue-400 underline" href="mailto:support@mhs.example.com">support@mhs.example.com</a>{' '}
          with your invoice reference.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-white mb-2">5. Processing Time</h2>
        <p>
          Approved refunds are processed within 7–10 business days to the original payment method.
        </p>
      </section>
    </LegalLayout>
  );
}
