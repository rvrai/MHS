export type RangeStatus = 'normal' | 'high' | 'low' | 'critical_high' | 'critical_low';
export type NoteSeverity = 'info' | 'warning' | 'critical';

export interface RangeSet {
  gender?: 'male' | 'female' | 'all';
  minAge?: number;
  maxAge?: number;
  ageUnit?: 'days' | 'months' | 'years';
  normalMin: number;
  normalMax: number;
  criticalMin?: number;
  criticalMax?: number;
}

export interface ShowWhen {
  fieldKey?: string;
  operator?: 'equals' | 'not_equals' | 'greater_than' | 'less_than' | 'not_empty' | 'empty';
  value?: unknown;
}

export interface ReferenceNote {
  status?: 'normal' | 'high' | 'low' | 'critical_high' | 'critical_low' | 'always';
  text?: string;
  severity?: NoteSeverity;
}

export interface FieldLike {
  key?: string;
  fieldType?: string;
  formulaExpression?: string;
  rangeSets?: RangeSet[];
  showWhen?: ShowWhen;
  alwaysShowNote?: string;
  aboveRangeNote?: string;
  belowRangeNote?: string;
  inRangeNote?: string;
  criticalHighNote?: string;
  criticalLowNote?: string;
  referenceNotes?: ReferenceNote[];
}

/** Safely evaluate a `{key}`-based formula expression against entered values. */
export function evaluateFormula(expression: string | undefined | null, values: Record<string, string>): number | null {
  if (!expression) return null;
  try {
    const expr = expression.replace(/\{([a-zA-Z0-9_]+)\}/g, (_m, key: string) => {
      const v = parseFloat(values[key] ?? '');
      return Number.isFinite(v) ? String(v) : '0';
    });
    const fn = new Function('Math', `"use strict"; return (${expr});`);
    const result = fn(Math);
    return typeof result === 'number' && Number.isFinite(result) ? result : null;
  } catch {
    return null;
  }
}

/** Find the range set matching the patient's gender + age (first match wins). */
export function findApplicableRange(rangeSets: RangeSet[] | undefined, gender: string, age: number | null): RangeSet | null {
  if (!rangeSets || rangeSets.length === 0) return null;
  const g = (gender || '').toLowerCase();
  return (
    rangeSets.find((rs) => {
      const rg = (rs.gender || 'all').toLowerCase();
      if (rg !== 'all' && rg !== g) return false;
      if (age == null) return true;
      if (rs.minAge != null && age < rs.minAge) return false;
      if (rs.maxAge != null && age > rs.maxAge) return false;
      return true;
    }) ||
    rangeSets.find((rs) => (rs.gender || 'all').toLowerCase() === 'all') ||
    null
  );
}

/** Classify a value against its applicable range (critical > abnormal > normal). */
export function evaluateRange(value: number, range: RangeSet | null): RangeStatus | null {
  if (!range || !Number.isFinite(value)) return null;
  if (range.criticalMin != null && value < range.criticalMin) return 'critical_low';
  if (range.criticalMax != null && value > range.criticalMax) return 'critical_high';
  if (value < range.normalMin) return 'low';
  if (value > range.normalMax) return 'high';
  return 'normal';
}

/** Determine whether a field should be shown given the current values. */
export function isFieldVisible(showWhen: ShowWhen | undefined, values: Record<string, string>): boolean {
  if (!showWhen || !showWhen.fieldKey) return true;
  const raw = values[showWhen.fieldKey];
  const op = showWhen.operator || 'equals';
  const expected = showWhen.value;
  switch (op) {
    case 'not_empty': return raw !== undefined && raw !== null && raw !== '';
    case 'empty': return raw === undefined || raw === null || raw === '';
    case 'equals': return String(raw ?? '') === String(expected ?? '');
    case 'not_equals': return String(raw ?? '') !== String(expected ?? '');
    case 'greater_than': return (parseFloat(raw ?? '') || 0) > (parseFloat(String(expected)) || 0);
    case 'less_than': return (parseFloat(raw ?? '') || 0) < (parseFloat(String(expected)) || 0);
    default: return true;
  }
}

/** Select the best note for a field's evaluated status (reference notes take priority). */
export function getFieldNote(field: FieldLike, status: RangeStatus | null): { text: string; severity: NoteSeverity } | null {
  if (field.alwaysShowNote) return { text: field.alwaysShowNote, severity: 'info' };
  if (field.referenceNotes && field.referenceNotes.length > 0) {
    const match = field.referenceNotes.find((n) => n.status === status) || field.referenceNotes.find((n) => n.status === 'always');
    if (match?.text) return { text: match.text, severity: match.severity || 'info' };
  }
  switch (status) {
    case 'critical_high': if (field.criticalHighNote) return { text: field.criticalHighNote, severity: 'critical' };
    case 'critical_low': if (field.criticalLowNote) return { text: field.criticalLowNote, severity: 'critical' };
    case 'high': if (field.aboveRangeNote) return { text: field.aboveRangeNote, severity: 'warning' };
    case 'low': if (field.belowRangeNote) return { text: field.belowRangeNote, severity: 'critical' };
    case 'normal': if (field.inRangeNote) return { text: field.inRangeNote, severity: 'info' };
    default: return null;
  }
}
