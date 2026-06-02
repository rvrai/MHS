/**
 * Unit tests for Observation Comparison Service.
 * Validates old vs new comparison, side-by-side report formatting,
 * and edge cases for the clinical observation engine.
 */
import { observationService } from '../../shared/services/observation.service';

describe('Observation Service — compareObservations()', () => {
  const currentObs = [
    { fieldId: 'f1', label: 'Hemoglobin', value: 10.2, unit: 'g/dL' },
    { fieldId: 'f2', label: 'WBC Count', value: 7500, unit: '/μL' },
    { fieldId: 'f3', label: 'Blood Pressure', value: '135/90', unit: 'mmHg' },
  ];

  const previousObs = [
    { fieldId: 'f1', label: 'Hemoglobin', value: 12.5, unit: 'g/dL' },
    { fieldId: 'f2', label: 'WBC Count', value: 7200, unit: '/μL' },
    { fieldId: 'f3', label: 'Blood Pressure', value: '120/80', unit: 'mmHg' },
  ];

  it('should detect changed values between visits', () => {
    const result = observationService.compareObservations(currentObs, previousObs);

    expect(result.changes).toContain('Hemoglobin');
    expect(result.changes).toContain('WBC Count');
    expect(result.changes).toContain('Blood Pressure');
    expect(result.changes).toHaveLength(3);

    // Verify changed flags
    const hgb = result.current.find((o) => o.label === 'Hemoglobin');
    expect(hgb?.changed).toBe(true);
    expect(hgb?.previousValue).toBe(12.5);
  });

  it('should return no changes when values are identical', () => {
    const sameObs = [
      { fieldId: 'f1', label: 'BP', value: '120/80', unit: 'mmHg' },
    ];

    const result = observationService.compareObservations(sameObs, sameObs);
    expect(result.changes).toHaveLength(0);
  });

  it('should handle null previous observations (new patient)', () => {
    const result = observationService.compareObservations(currentObs, null);

    expect(result.changes).toHaveLength(0);
    result.current.forEach((obs) => {
      expect(obs.changed).toBe(false);
      expect(obs.previousValue).toBeNull();
    });
  });

  it('should handle empty previous observations array', () => {
    const result = observationService.compareObservations(currentObs, []);

    expect(result.changes).toHaveLength(0);
  });

  it('should handle new fields not present in previous visit', () => {
    const currentWithNew = [
      ...currentObs,
      { fieldId: 'f4', label: 'SpO2', value: 98, unit: '%' },
    ];

    const result = observationService.compareObservations(currentWithNew, previousObs);
    const spo2 = result.current.find((o) => o.label === 'SpO2');
    expect(spo2?.changed).toBe(false);
    expect(spo2?.previousValue).toBeNull();
  });

  it('should correctly flag unchanged values', () => {
    const unchangedObs = [
      { fieldId: 'f1', label: 'Test', value: 'stable', unit: '' },
    ];

    const result = observationService.compareObservations(unchangedObs, unchangedObs);
    expect(result.current[0].changed).toBe(false);
  });
});

describe('Observation Service — formatSideBySideComparison()', () => {
  it('should format multiple reports into columns and rows', () => {
    const reports = [
      {
        date: '2026-01-15',
        doctorName: 'Dr. Patel',
        observations: [
          { label: 'Hemoglobin', value: 12.5, unit: 'g/dL' },
          { label: 'WBC', value: 7200, unit: '/μL' },
        ],
      },
      {
        date: '2026-03-22',
        doctorName: 'Dr. Singh',
        observations: [
          { label: 'Hemoglobin', value: 11.0, unit: 'g/dL' },
          { label: 'WBC', value: 8000, unit: '/μL' },
          { label: 'Platelets', value: 250, unit: '×10³/μL' },
        ],
      },
    ];

    const result = observationService.formatSideBySideComparison(reports);

    expect(result.columns).toHaveLength(2);
    expect(result.columns[0]).toContain('Dr. Patel');
    expect(result.columns[1]).toContain('Dr. Singh');

    // Rows should include all unique labels
    const labels = result.rows.map((r) => r.label);
    expect(labels).toContain('Hemoglobin');
    expect(labels).toContain('WBC');
    expect(labels).toContain('Platelets');

    // Each row should have values for each column
    result.rows.forEach((row) => {
      expect(row.values).toHaveLength(2);
    });
  });

  it('should handle empty reports array', () => {
    const result = observationService.formatSideBySideComparison([]);
    expect(result.columns).toHaveLength(0);
    expect(result.rows).toHaveLength(0);
  });

  it('should return null for missing observation in a report', () => {
    const reports = [
      { date: '2026-01-15', doctorName: 'Dr. A', observations: [{ label: 'BP', value: '120/80', unit: 'mmHg' }] },
      { date: '2026-02-15', doctorName: 'Dr. B', observations: [] },
    ];

    const result = observationService.formatSideBySideComparison(reports);
    const bpRow = result.rows.find((r) => r.label === 'BP');
    expect(bpRow?.values[0]).toEqual({ value: '120/80', unit: 'mmHg' });
    expect(bpRow?.values[1]).toBeNull(); // No observation in 2nd report
  });
});
