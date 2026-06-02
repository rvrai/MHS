import { Response } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import { BirthReport } from '../../shared/models/birth-report.model';
import { auditFromRequest } from '../../shared/services/audit.service';
import { z } from 'zod';

const createBirthReportSchema = z.object({
  patientId: z.string(),
  doctorId: z.string(),
  babyGender: z.enum(['male', 'female', 'other']),
  dateOfBirth: z.string(),
  timeOfBirth: z.string().optional(),
  birthWeight: z.number().min(0).optional(),
  description: z.string().optional(),
  complications: z.string().optional(),
  branchId: z.string().optional(),
});

/**
 * Birth Report Controller — Admin Panel
 *
 * CRUD for birth reports linked to patients and doctors.
 * Part of the clinical documentation module inspired by hospitalMS/DanpheEMR.
 */
class BirthReportController {
  /** POST /api/birth-reports — Record a new birth report */
  async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      const input = createBirthReportSchema.parse(req.body);
      const report = await BirthReport.create({
        ...input,
        dateOfBirth: new Date(input.dateOfBirth),
        organizationId: req.user!.organizationId,
        branchId: input.branchId || req.user!.branchId,
      });
      await auditFromRequest(req, 'create', 'birth_reports', report._id.toString());
      res.status(201).json({ success: true, data: report });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', details: error.errors } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: error.message } });
    }
  }

  /** GET /api/birth-reports — List birth reports with filters */
  async list(req: AuthRequest, res: Response): Promise<void> {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const perPage = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const skip = (page - 1) * perPage;

    const filter: any = { organizationId: req.user!.organizationId };

    if (req.query.patientId) filter.patientId = req.query.patientId;
    if (req.query.doctorId) filter.doctorId = req.query.doctorId;
    if (req.query.startDate && req.query.endDate) {
      filter.dateOfBirth = {
        $gte: new Date(req.query.startDate as string),
        $lte: new Date(req.query.endDate as string),
      };
    }

    const [reports, total] = await Promise.all([
      BirthReport.find(filter)
        .populate('patientId', 'firstName lastName patientId')
        .populate('doctorId', 'firstName lastName')
        .sort({ dateOfBirth: -1 })
        .skip(skip).limit(perPage).lean(),
      BirthReport.countDocuments(filter),
    ]);

    res.json({ success: true, data: reports, meta: { page, perPage, total } });
  }

  /** GET /api/birth-reports/:id — Get single birth report */
  async getById(req: AuthRequest, res: Response): Promise<void> {
    const report = await BirthReport.findOne({
      _id: req.params.id,
      organizationId: req.user!.organizationId,
    })
      .populate('patientId', 'firstName lastName patientId dateOfBirth gender')
      .populate('doctorId', 'firstName lastName')
      .lean();

    if (!report) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Birth report not found' } });
      return;
    }
    res.json({ success: true, data: report });
  }

  /** PUT /api/birth-reports/:id — Update birth report */
  async update(req: AuthRequest, res: Response): Promise<void> {
    const updates: any = {};
    if (req.body.babyGender) updates.babyGender = req.body.babyGender;
    if (req.body.dateOfBirth) updates.dateOfBirth = new Date(req.body.dateOfBirth);
    if (req.body.timeOfBirth !== undefined) updates.timeOfBirth = req.body.timeOfBirth;
    if (req.body.birthWeight !== undefined) updates.birthWeight = req.body.birthWeight;
    if (req.body.description !== undefined) updates.description = req.body.description;
    if (req.body.complications !== undefined) updates.complications = req.body.complications;
    if (req.body.doctorId) updates.doctorId = req.body.doctorId;

    const report = await BirthReport.findOneAndUpdate(
      { _id: req.params.id, organizationId: req.user!.organizationId },
      updates,
      { new: true }
    );

    if (!report) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Birth report not found' } });
      return;
    }

    await auditFromRequest(req, 'update', 'birth_reports', report._id.toString());
    res.json({ success: true, data: report });
  }
}

export const birthReportController = new BirthReportController();
