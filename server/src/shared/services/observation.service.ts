/**
 * Observation Comparison Service
 *
 * Core clinical feature: compares old vs new observations for a patient
 * and identifies changed values to be rendered in bold in the UI.
 *
 * On print preview, old data is hidden by default unless the doctor
 * explicitly chooses to include previous observations.
 */
class ObservationService {
  /**
   * Compare current observations with previous visit observations.
   * Returns changed fields with a `changed` flag for bold rendering.
   */
  compareObservations(
    currentObservations: Array<{ fieldId: string; label: string; value: any; unit: string }>,
    previousObservations: Array<{ fieldId: string; label: string; value: any; unit: string }> | null
  ): {
    current: Array<{ label: string; value: any; unit: string; previousValue: any | null; changed: boolean }>;
    changes: string[]; // List of field labels that changed
  } {
    if (!previousObservations || previousObservations.length === 0) {
      return {
        current: currentObservations.map((obs) => ({
          label: obs.label,
          value: obs.value,
          unit: obs.unit,
          previousValue: null,
          changed: false,
        })),
        changes: [],
      };
    }

    const prevMap = new Map(previousObservations.map((p) => [p.fieldId, p]));
    const changes: string[] = [];

    const current = currentObservations.map((curr) => {
      const prev = prevMap.get(curr.fieldId);
      const changed = prev ? prev.value !== curr.value : false;

      if (changed) {
        changes.push(curr.label);
      }

      return {
        label: curr.label,
        value: curr.value,
        unit: curr.unit,
        previousValue: prev?.value ?? null,
        changed,
      };
    });

    return { current, changes };
  }

  /**
   * Format comparison for side-by-side report view.
   * Returns up to 5 reports side by side for comparison.
   */
  formatSideBySideComparison(
    reports: Array<{
      date: string;
      doctorName: string;
      observations: Array<{ label: string; value: any; unit: string }>;
    }>
  ): {
    columns: string[]; // Field labels (shared across reports)
    rows: Array<{ label: string; values: Array<{ value: any; unit: string } | null> }>;
  } {
    if (reports.length === 0) return { columns: [], rows: [] };

    // Collect all unique field labels across all reports
    const allLabels = new Set<string>();
    for (const report of reports) {
      for (const obs of report.observations) {
        allLabels.add(obs.label);
      }
    }

    const columns = reports.map((r) => `${r.date} (${r.doctorName})`);
    const rows = Array.from(allLabels).map((label) => {
      const values = reports.map((report) => {
        const obs = report.observations.find((o) => o.label === label);
        return obs ? { value: obs.value, unit: obs.unit } : null;
      });
      return { label, values };
    });

    return { columns, rows };
  }
}

export const observationService = new ObservationService();
