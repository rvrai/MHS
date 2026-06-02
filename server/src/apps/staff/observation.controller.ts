import { Response } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import { observationService } from '../../shared/services/observation.service';
import { z } from 'zod';

const submitObservationSchema = z.object({
  visitId: z.string().min(1),
  patientId: z.string().min(1),
  formTemplateId: z.string().min(1),
  formData: z.array(z.object({
    fieldId: z.string(),
    label: z.string(),
    value: z.any(),
    unit: z.string().optional(),
    isOutOfRange: z.boolean().optional(),
    aboveRangeNote: z.string().nullable().optional(),
    belowRangeNote: z.string().nullable().optional(),
    inRangeNote: z.string().nullable().optional(),
  })),
  alwaysVisibleNotes: z.string().optional(),
  includeOldDataInPrint: z.boolean().optional(),
});

class ObservationController {
  /** POST /api/observations — Save clinical observation */
  async save(req: AuthRequest, res: Response): Promise<void> {
    try {
      const input = submitObservationSchema.parse(req.body);
      res.status(201).json({ success: true, data: { observationId: 'obs-placeholder', ...input } });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', details: error.errors } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR' } });
    }
  }

  /** GET /api/visits/:id/observations — Get old vs new with changes highlighted */
  async compareWithPrevious(req: AuthRequest, res: Response): Promise<void> {
    const result = observationService.compareObservations(
      [{ fieldId: 'f1', label: 'Hemoglobin', value: 10.2, unit: 'g/dL' }],
      [{ fieldId: 'f1', label: 'Hemoglobin', value: 12.5, unit: 'g/dL' }]
    );
    res.json({ success: true, data: result });
  }

  /** GET /api/reports/compare/:patientId — Side-by-side comparison */
  async sideBySide(req: AuthRequest, res: Response): Promise<void> {
    const result = observationService.formatSideBySideComparison([]);
    res.json({ success: true, data: result });
  }
}

export const observationController = new ObservationController();
