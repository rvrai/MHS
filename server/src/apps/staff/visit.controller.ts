import { Response } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import { Visit } from '../../shared/models/visit.model';
import { z } from 'zod';

const createVisitSchema = z.object({
  patientId: z.string().min(1),
  visitType: z.string(),
  department: z.string().optional(),
  doctorName: z.string().optional(),
  chiefComplaint: z.string().optional(),
  hdm: z.string().optional(),
  diagnosis: z.string().optional(),
  vitals: z.object({
    bp: z.string().optional(),
    pulse: z.number().optional(),
    temperature: z.number().optional(),
    spo2: z.number().optional(),
    respRate: z.number().optional(),
    weight: z.number().optional(),
    height: z.number().optional(),
    bmi: z.number().optional(),
  }).optional(),
});

/**
 * Visit Controller — Staff Panel
 * Handles visit creation, listing, and patient history timeline.
 */
class VisitController {
  /** POST /api/visits — Create a new patient visit */
  async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      const input = createVisitSchema.parse(req.body);

      const previousVisitCount = await Visit.countDocuments({
        patientId: input.patientId,
        isArchived: false,
      });

      const visit = await Visit.create({
        organizationId: req.user?.organizationId,
        branchId: req.user?.branchId,
        patientId: input.patientId,
        visitType: input.visitType,
        department: input.department,
        doctorName: input.doctorName,
        doctorId: req.user?.userId,
        chiefComplaint: input.chiefComplaint,
        hdm: input.hdm,
        diagnosis: input.diagnosis,
        vitals: input.vitals || {},
        status: 'checked_in',
        date: new Date(),
      });

      res.status(201).json({
        success: true,
        data: {
          _id: visit._id,
          message: 'Visit created',
          isRevisit: previousVisitCount > 0,
          previousVisitCount,
          patientId: input.patientId,
          visitType: input.visitType,
        },
      });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', details: error.errors } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: error.message } });
    }
  }

  /** GET /api/visits/:id — Get visit detail with observations */
  async getVisit(req: AuthRequest, res: Response): Promise<void> {
    try {
      const visit = await Visit.findById(req.params.id).populate('patientId', 'firstName lastName dateOfBirth gender').lean();
      if (!visit) {
        res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Visit not found' } });
        return;
      }

      // Get previous visits for comparison
      const previousVisits = await Visit.find({
        patientId: (visit as any).patientId?._id || (visit as any).patientId,
        _id: { $ne: visit._id },
        isArchived: false,
      }).sort({ date: -1 }).limit(5).lean();

      res.json({
        success: true,
        data: {
          visit,
          previousVisits,
          observations: { current: (visit as any).vitals || {}, previous: previousVisits[0]?.vitals || {} },
        },
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: err.message } });
    }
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
