import { Response } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import { ClinicalNote } from '../../shared/models/clinical-note.model';
import { auditFromRequest } from '../../shared/services/audit.service';
import { z } from 'zod';

const createClinicalNoteSchema = z.object({
  patientId: z.string(),
  doctorId: z.string().optional(),
  appointmentId: z.string().optional(),
  chiefComplaint: z.string().optional(),
  subjective: z.string().optional(),
  objective: z.string().optional(),
  assessment: z.string().optional(),
  plan: z.string().optional(),
  vitals: z.object({
    temperature: z.number().optional(),
    pulse: z.number().optional(),
    respiratoryRate: z.number().optional(),
    bloodPressureSystolic: z.number().optional(),
    bloodPressureDiastolic: z.number().optional(),
    spo2: z.number().optional(),
    height: z.number().optional(),
    weight: z.number().optional(),
    bmi: z.number().optional(),
  }).optional(),
  diagnosis: z.array(z.object({
    code: z.string(),
    name: z.string(),
    type: z.enum(['primary', 'secondary', 'provisional']).optional(),
  })).optional(),
});

const updateClinicalNoteSchema = createClinicalNoteSchema.partial();

class ClinicalController {
  /** POST /api/clinical-notes */
  async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      const input = createClinicalNoteSchema.parse(req.body);
      const note = await ClinicalNote.create({
        ...input,
        organizationId: req.user!.organizationId,
        branchId: req.user!.branchId,
        doctorId: input.doctorId || req.user!.userId,
      });
      await auditFromRequest(req, 'create', 'clinical_notes', note._id.toString());
      res.status(201).json({ success: true, data: note });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', details: error.errors } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR' } });
    }
  }

  /** GET /api/clinical-notes */
  async list(req: AuthRequest, res: Response): Promise<void> {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const perPage = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const skip = (page - 1) * perPage;

    const filter: any = { organizationId: req.user!.organizationId };

    if (req.query.patientId) filter.patientId = req.query.patientId;
    if (req.query.doctorId) filter.doctorId = req.query.doctorId;
    if (req.query.startDate && req.query.endDate) {
      filter.visitDate = {
        $gte: new Date(req.query.startDate as string),
        $lte: new Date(req.query.endDate as string),
      };
    }
    if (req.query.isSigned !== undefined) {
      filter.isSigned = req.query.isSigned === 'true';
    }

    const [notes, total] = await Promise.all([
      ClinicalNote.find(filter).sort({ visitDate: -1 }).skip(skip).limit(perPage).lean(),
      ClinicalNote.countDocuments(filter),
    ]);

    res.json({ success: true, data: notes, meta: { page, perPage, total } });
  }

  /** GET /api/clinical-notes/:id */
  async getById(req: AuthRequest, res: Response): Promise<void> {
    const note = await ClinicalNote.findOne({
      _id: req.params.id,
      organizationId: req.user!.organizationId,
    }).lean();

    if (!note) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }

    res.json({ success: true, data: note });
  }

  /** PUT /api/clinical-notes/:id */
  async update(req: AuthRequest, res: Response): Promise<void> {
    try {
      const existing = await ClinicalNote.findOne({
        _id: req.params.id,
        organizationId: req.user!.organizationId,
      });

      if (!existing) {
        res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
        return;
      }

      if (existing.isSigned) {
        res.status(409).json({ success: false, error: { code: 'SIGNED', message: 'Cannot update a signed clinical note' } });
        return;
      }

      const input = updateClinicalNoteSchema.parse(req.body);
      const note = await ClinicalNote.findOneAndUpdate(
        { _id: req.params.id, organizationId: req.user!.organizationId },
        input,
        { new: true }
      );

      await auditFromRequest(req, 'update', 'clinical_notes', note!._id.toString());
      res.json({ success: true, data: note });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', details: error.errors } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR' } });
    }
  }

  /** PATCH /api/clinical-notes/:id/sign */
  async sign(req: AuthRequest, res: Response): Promise<void> {
    const existing = await ClinicalNote.findOne({
      _id: req.params.id,
      organizationId: req.user!.organizationId,
    });

    if (!existing) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }

    if (existing.isSigned) {
      res.status(409).json({ success: false, error: { code: 'ALREADY_SIGNED', message: 'Clinical note is already signed' } });
      return;
    }

    const note = await ClinicalNote.findOneAndUpdate(
      { _id: req.params.id, organizationId: req.user!.organizationId },
      { isSigned: true, signedBy: req.user!.userId, signedAt: new Date() },
      { new: true }
    );

    await auditFromRequest(req, 'sign', 'clinical_notes', note!._id.toString());
    res.json({ success: true, data: note });
  }
}

export const clinicalController = new ClinicalController();