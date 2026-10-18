import { ContactViewModel } from './useContactViewModel';

/**
 * Contact feature — View layer (MVVM).
 * Pure presentational component with accessible, keyboard-navigable controls.
 */
interface ContactFormProps {
  vm: ContactViewModel;
}

export function ContactForm({ vm }: ContactFormProps) {
  const { form, status, error, subjectOptions, update, submit } = vm;
  const requiredComplete =
    form.name.trim() !== '' &&
    form.email.trim() !== '' &&
    form.message.trim() !== '' &&
    form.consentContact &&
    form.consentPrivacy &&
    form.ageConfirmed;
  const disabled = status === 'submitting' || !requiredComplete;

  const inputClass =
    'w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent/60';

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (requiredComplete) submit();
      }}
      noValidate
      className="space-y-5"
    >
      {error && (
        <div role="alert" className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-red-400 text-sm">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="contact-name" className="block text-xs text-gray-400 mb-1">
          Full name <span className="text-red-400" aria-hidden="true">*</span>
        </label>
        <input
          id="contact-name"
          type="text"
          autoComplete="name"
          required
          value={form.name}
          onChange={(e) => update('name', e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="contact-email" className="block text-xs text-gray-400 mb-1">
          Email <span className="text-red-400" aria-hidden="true">*</span>
        </label>
        <input
          id="contact-email"
          type="email"
          autoComplete="email"
          required
          value={form.email}
          onChange={(e) => update('email', e.target.value)}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="contact-subject" className="block text-xs text-gray-400 mb-1">
          Subject
        </label>
        <select
          id="contact-subject"
          value={form.subject}
          onChange={(e) => update('subject', e.target.value)}
          className={inputClass}
        >
          {subjectOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="contact-message" className="block text-xs text-gray-400 mb-1">
          Message <span className="text-red-400" aria-hidden="true">*</span>
        </label>
        <textarea
          id="contact-message"
          rows={4}
          required
          value={form.message}
          onChange={(e) => update('message', e.target.value)}
          className={inputClass + ' resize-none'}
        />
      </div>

      <fieldset className="space-y-3 border border-gray-700 rounded-lg p-4">
        <legend className="text-xs text-gray-400 px-1">Consents</legend>

        <label htmlFor="consent-contact" className="flex items-start gap-3 cursor-pointer">
          <input
            id="consent-contact"
            type="checkbox"
            checked={form.consentContact}
            onChange={(e) => update('consentContact', e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-gray-600 bg-gray-800 text-accent focus:ring-accent/40"
          />
          <span className="text-sm text-gray-300">
            I consent to being contacted regarding this message.
            <span className="text-red-400" aria-hidden="true">*</span>
          </span>
        </label>

        <label htmlFor="consent-privacy" className="flex items-start gap-3 cursor-pointer">
          <input
            id="consent-privacy"
            type="checkbox"
            checked={form.consentPrivacy}
            onChange={(e) => update('consentPrivacy', e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-gray-600 bg-gray-800 text-accent focus:ring-accent/40"
          />
          <span className="text-sm text-gray-300">
            I consent to the processing of my data as described in the{' '}
            <a href="/privacy" className="text-blue-400 underline">Privacy Policy</a>.
            <span className="text-red-400" aria-hidden="true">*</span>
          </span>
        </label>

        <label htmlFor="consent-age" className="flex items-start gap-3 cursor-pointer">
          <input
            id="consent-age"
            type="checkbox"
            checked={form.ageConfirmed}
            onChange={(e) => update('ageConfirmed', e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-gray-600 bg-gray-800 text-accent focus:ring-accent/40"
          />
          <span className="text-sm text-gray-300">
            I confirm I am 18 or older (or have parental/guardian consent to send this message).
            <span className="text-red-400" aria-hidden="true">*</span>
          </span>
        </label>
      </fieldset>

      <button
        type="submit"
        disabled={disabled}
        className="w-full flex items-center justify-center gap-2 py-2.5 bg-gradient-to-r from-accent to-cyan-600 text-white rounded-lg font-medium text-sm hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-accent/40"
      >
        {status === 'submitting' ? 'Sending…' : 'Send message'}
      </button>
    </form>
  );
}

