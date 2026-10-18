import apiClient from '../../api/client';
import { tryCatchAsync } from '@mhs/shared';
import type { Result, AppError } from '@mhs/shared';

/**
 * Contact feature — Model layer (MVVM).
 *
 * Owns the data shape and the single network call. Every result is expressed
 * as a `Result<ContactResponse, AppError>` so the ViewModel never deals with
 * raw exceptions or ad-hoc boolean success flags.
 *
 * Data-minimization: only the fields actually needed to route a message are
 * collected. No analytics, tracking, or marketing consent is requested.
 */
export interface ContactMessage {
  name: string;
  email: string;
  subject: string;
  message: string;
  /** Explicit consent to be contacted about this message */
  consentContact: boolean;
  /** Explicit consent to data processing per the Privacy Policy */
  consentPrivacy: boolean;
  /** Age consent — sender confirms they are 18 or older */
  ageConfirmed: boolean;
}

export interface ContactResponse {
  referenceId: string;
  message: string;
}

export const SUBJECT_OPTIONS = [
  { value: 'General', label: 'General enquiry' },
  { value: 'Appointment', label: 'Appointment help' },
  { value: 'Billing', label: 'Billing & payments' },
  { value: 'Report', label: 'Medical reports' },
  { value: 'Feedback', label: 'Feedback' },
];

export async function submitContactMessage(
  input: ContactMessage
): Promise<Result<ContactResponse, AppError>> {
  return tryCatchAsync(
    async () => {
      const { data } = await apiClient.post('/contact', input);
      if (!data?.success) {
        throw new Error(data?.error?.message || 'Failed to send message');
      }
      return data.data as ContactResponse;
    },
    (err) => ({
      code: 'CONTACT_FAILED',
      message:
        (err as any)?.response?.data?.error?.message ||
        (err instanceof Error ? err.message : 'Failed to send message'),
    })
  );
}
