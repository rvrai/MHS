/**
 * Report template types — used to categorize header/layout templates so each
 * report kind (Lab Report, Billing, OPD, Appointment, Prescription, …) gets
 * its own proper header.
 */
export interface TemplateTypeOption {
  value: string;
  label: string;
}

export const TEMPLATE_TYPES: TemplateTypeOption[] = [
  { value: 'report', label: 'Report' },
  { value: 'labReport', label: 'Lab Report' },
  { value: 'billing', label: 'Billing' },
  { value: 'receipt', label: 'Receipt' },
  { value: 'opd', label: 'OPD' },
  { value: 'appointmentLetter', label: 'Appointment Report' },
  { value: 'prescription', label: 'Prescription' },
  { value: 'dischargeSummary', label: 'Discharge Summary' },
  { value: 'clinicalNote', label: 'Clinical Note' },
  { value: 'letterhead', label: 'Letterhead' },
];

export function templateTypeLabel(value?: string): string {
  return TEMPLATE_TYPES.find((t) => t.value === value)?.label || value || 'Letterhead';
}
