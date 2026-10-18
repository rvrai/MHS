import { useState } from 'react';
import { isSuccess } from '@mhs/shared';
import { ContactMessage, submitContactMessage, SUBJECT_OPTIONS } from './contactModel';

/**
 * Contact feature — ViewModel layer (MVVM).
 *
 * Encapsulates all form state, validation, and the async submit flow.
 * The View (ContactForm) only renders `form`/`status` and calls `update`/`submit`.
 * No business logic leaks into the component.
 */

export type ContactStatus = 'idle' | 'submitting' | 'success' | 'error';

export interface ContactViewModel {
  form: ContactMessage;
  status: ContactStatus;
  error: string;
  referenceId: string;
  subjectOptions: typeof SUBJECT_OPTIONS;
  update: <K extends keyof ContactMessage>(key: K, value: ContactMessage[K]) => void;
  submit: () => Promise<void>;
  reset: () => void;
}

const EMPTY: ContactMessage = {
  name: '',
  email: '',
  subject: 'General',
  message: '',
  consentContact: false,
  consentPrivacy: false,
  ageConfirmed: false,
};

export function useContactViewModel(): ContactViewModel {
  const [form, setForm] = useState<ContactMessage>(EMPTY);
  const [status, setStatus] = useState<ContactStatus>('idle');
  const [error, setError] = useState('');
  const [referenceId, setReferenceId] = useState('');

  const update = <K extends keyof ContactMessage>(key: K, value: ContactMessage[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const submit = async () => {
    setStatus('submitting');
    setError('');
    const result = await submitContactMessage(form);
    if (isSuccess(result)) {
      setReferenceId(result.value.referenceId);
      setStatus('success');
    } else {
      setError(result.error.message);
      setStatus('error');
    }
  };

  const reset = () => {
    setForm(EMPTY);
    setStatus('idle');
    setError('');
    setReferenceId('');
  };

  return {
    form,
    status,
    error,
    referenceId,
    subjectOptions: SUBJECT_OPTIONS,
    update,
    submit,
    reset,
  };
}
