import { Response } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import { Prescription } from '../../shared/models/prescription.model';
import { auditFromRequest } from '../../shared/services/audit.service';
import { z } from 'zod';

const createPrescriptionSchema = z.object({
  patientId: z.string(),
  doctorId: z.string().optional(),
  clinicalNoteId: z.string().optional(),
  medications: z.array(z.object({
    drugName: z.string(),
    dosage: z.string(),
    frequency: z.string(),
    duration: z.string(),
    route: z.enum(['oral', 'iv', 'im', 'sc', 'topical', 'inhalation', 'rectal', 'sublingual']).nullable().optional(),
    instructions: z.string().optional(),
    quantity: z.number(),
  })),
  notes: z.string().optional(),
  isChronic: z.boolean().optional(),
});

class PrescriptionController {
  /** POST /api/prescriptions */
  async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      const input = createPrescriptionSchema.parse(req.body);
      const prescription = await Prescription.create({
        ...input,
        organizationId: req.user!.organizationId,
        branchId: req.user!.branchId,
        doctorId: input.doctorId || req.user!.userId,
      });
      await auditFromRequest(req, 'create', 'prescriptions', prescription._id.toString());
      res.status(201).json({ success: true, data: prescription });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', details: error.errors } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR' } });
    }
  }

  /** GET /api/prescriptions */
  async list(req: AuthRequest, res: Response): Promise<void> {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const perPage = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const skip = (page - 1) * perPage;

    const filter: any = { organizationId: req.user!.organizationId };

    if (req.query.patientId) filter.patientId = req.query.patientId;
    if (req.query.doctorId) filter.doctorId = req.query.doctorId;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.pharmacyStatus) filter.pharmacyStatus = req.query.pharmacyStatus;
    if (req.query.startDate && req.query.endDate) {
      filter.prescriptionDate = {
        $gte: new Date(req.query.startDate as string),
        $lte: new Date(req.query.endDate as string),
      };
    }

    const [prescriptions, total] = await Promise.all([
      Prescription.find(filter).sort({ prescriptionDate: -1 }).skip(skip).limit(perPage).lean(),
      Prescription.countDocuments(filter),
    ]);

    res.json({ success: true, data: prescriptions, meta: { page, perPage, total } });
  }

  /** GET /api/prescriptions/:id */
  async getById(req: AuthRequest, res: Response): Promise<void> {
    const prescription = await Prescription.findOne({
      _id: req.params.id,
      organizationId: req.user!.organizationId,
    }).lean();

    if (!prescription) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }

    res.json({ success: true, data: prescription });
  }

  /** PATCH /api/prescriptions/:id/dispense */
  async dispense(req: AuthRequest, res: Response): Promise<void> {
    const { pharmacyStatus } = req.body;
    if (!['dispensed', 'partial'].includes(pharmacyStatus)) {
      res.status(400).json({ success: false, error: { code: 'INVALID_STATUS', message: 'pharmacyStatus must be dispensed or partial' } });
      return;
    }

    const prescription = await Prescription.findOneAndUpdate(
      { _id: req.params.id, organizationId: req.user!.organizationId },
      { pharmacyStatus },
      { new: true }
    );

    if (!prescription) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }

    await auditFromRequest(req, 'dispense', 'prescriptions', prescription._id.toString());
    res.json({ success: true, data: prescription });
  }

  /** PATCH /api/prescriptions/:id/cancel */
  async cancel(req: AuthRequest, res: Response): Promise<void> {
    const prescription = await Prescription.findOneAndUpdate(
      { _id: req.params.id, organizationId: req.user!.organizationId },
      { status: 'cancelled' },
      { new: true }
    );

    if (!prescription) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }

    await auditFromRequest(req, 'cancel', 'prescriptions', prescription._id.toString());
    res.json({ success: true, data: prescription });
  }
}

export const prescriptionController = new PrescriptionController();