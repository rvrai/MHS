import { Response } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import { z } from 'zod';

const createVisitSchema = z.object({
  patientId: z.string().min(1),
  visitType: z.enum(['op', 'ip', 'er']),
  departmentId: z.string().optional(),
  chiefComplaint: z.string().optional(),
});

/**
 * Visit Controller — Staff Panel
 * Handles visit creation, old vs new observation comparison,
 * and patient history timeline.
 */
class VisitController {
  /** POST /api/visits — Create a new patient visit (check-in) */
  async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      const input = createVisitSchema.parse(req.body);

      // Check if patient has previous visits for revisit detection
      const previousVisitCount = 0; // Placeholder — Visit model pending

      // Highlight: if previous visits exist, flag as revisit
      // Old vs new observation comparison happens during form filling

      res.status(201).json({
        success: true,
        data: {
          message: 'Visit created',
          isRevisit: previousVisitCount > 0,
          previousVisitCount,
          visitId: 'placeholder-visit-id',
          patientId: input.patientId,
          visitType: input.visitType,
          doctorId: req.user!.userId,
        },
      });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', details: error.errors } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR' } });
    }
  }

  /** GET /api/visits/:id — Get visit detail with observations */
  async getVisit(req: AuthRequest, res: Response): Promise<void> {
    res.json({
      success: true,
      data: {
        visitId: req.params.id,
        observations: {
          current: [],
          previous: [], // Old observations for comparison
          changes: [],  // Fields that changed between visits (bold in UI)
        },
      },
    });
  }

  /** GET /api/reports/compare/:patientId — Side-by-side report comparison */
  async compareReports(req: AuthRequest, res: Response): Promise<void> {
    const { reportIds } = req.query;
    res.json({
      success: true,
      data: {
        patientId: req.params.patientId,
        reports: [], // Multiple reports side-by-side
      },
    });
  }
}

export const visitController = new VisitController();
