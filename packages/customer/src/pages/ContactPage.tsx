import { useContactViewModel } from '../features/contact/useContactViewModel';
import { ContactForm } from '../features/contact/ContactForm';
import { Modal } from '../components/Modal';
import { usePageTitle, useDocumentMeta } from '@mhs/shared';

/**
 * Contact page — public "send a message" form.
 * On success, shows an accessible "Thank you" (ThanQ) modal with the
 * reference id. Includes age + privacy + contact consents in the form.
 */
export default function ContactPage() {
  const vm = useContactViewModel();
  usePageTitle('Contact Us');
  useDocumentMeta({
    title: 'Contact Us',
    description: 'Send a message to the hospital team. We respond within one business day.',
    path: '/contact',
  });

  return (
    <main id="main-content" className="min-h-screen bg-void flex items-center justify-center p-4">
      <div className="w-full max-w-lg glass-light rounded-2xl p-8 border border-glass-border">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-white">Contact Us</h1>
          <p className="text-gray-400 text-sm mt-1">We usually reply within one business day.</p>
        </div>

        <ContactForm vm={vm} />

        <Modal
          open={vm.status === 'success'}
          onClose={vm.reset}
          title="Thank you!"
          titleId="contact-thankyou-title"
        >
          <p className="text-gray-300">
            Your message has been received. Our team will get back to you shortly.
          </p>
          {vm.referenceId && (
            <p className="mt-3 text-sm text-gray-400">
              Reference: <span className="text-accent font-mono">{vm.referenceId}</span>
            </p>
          )}
          <button
            type="button"
            onClick={vm.reset}
            className="mt-6 w-full py-2.5 bg-gradient-to-r from-accent to-cyan-600 text-white rounded-lg font-medium text-sm focus:outline-none focus:ring-2 focus:ring-accent/40"
          >
            Done
          </button>
        </Modal>
      </div>
    </main>
  );
}
