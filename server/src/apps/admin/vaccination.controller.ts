import { Response } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import { Vaccination } from '../../shared/models/vaccination.model';
import { auditFromRequest } from '../../shared/services/audit.service';
import { z } from 'zod';

const createVaccineSchema = z.object({
  vaccineName: z.string().min(2).max(200),
  vaccineCode: z.string().min(2).max(50),
  manufacturer: z.string().optional(),
  doseCount: z.number().min(1).optional(),
  recommendedAges: z.string().optional(),
  sideEffects: z.string().optional(),
  storageRequirements: z.string().optional(),
  isActive: z.boolean().optional(),
});

const recordVaccinationSchema = z.object({
  patientId: z.string(),
  vaccineId: z.string(),
  doseNumber: z.number().min(1),
  administeredDate: z.string(),
  administeredBy: z.string(),
  batchNumber: z.string().optional(),
  expiryDate: z.string().optional(),
  site: z.string().optional(),
  notes: z.string().optional(),
  branchId: z.string().optional(),
});

/**
 * Vaccination Controller — Admin Panel
 *
 * Manages vaccine master catalog and patient vaccination records.
 * Inspired by DanpheEMR Vaccination module.
 */
class VaccinationController {
  // === Vaccine Master ===

  /** POST /api/vaccination/vaccines — Add vaccine to catalog */
  async createVaccine(req: AuthRequest, res: Response): Promise<void> {
    try {
      const input = createVaccineSchema.parse(req.body);
      const vaccine = await Vaccination.create({
        ...input,
        type: 'vaccine_master',
        organizationId: req.user!.organizationId,
        createdBy: req.user!.userId,
      });
      await auditFromRequest(req, 'create', 'vaccinations', vaccine._id.toString());
      res.status(201).json({ success: true, data: vaccine });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', details: error.errors } });
        return;
      }
      if (error.code === 11000) {
        res.status(409).json({ success: false, error: { code: 'DUPLICATE_CODE', message: 'Vaccine code already exists' } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: error.message } });
    }
  }

  /** GET /api/vaccination/vaccines — List vaccine catalog */
  async listVaccines(req: AuthRequest, res: Response): Promise<void> {
    const filter: any = {
      organizationId: req.user!.organizationId,
      type: 'vaccine_master',
    };

    if (req.query.isActive === 'true') filter.isActive = true;
    if (req.query.search) {
      filter.$or = [
        { vaccineName: { $regex: req.query.search, $options: 'i' } },
        { vaccineCode: { $regex: req.query.search, $options: 'i' } },
      ];
    }

    const vaccines = await Vaccination.find(filter).sort({ vaccineName: 1 }).lean();
    res.json({ success: true, data: vaccines });
  }

  // === Patient Vaccination Records ===

  /** POST /api/vaccination/records — Record patient vaccination */
  async recordVaccination(req: AuthRequest, res: Response): Promise<void> {
    try {
      const input = recordVaccinationSchema.parse(req.body);
      const record = await Vaccination.create({
        ...input,
        type: 'patient_record',
        administeredDate: new Date(input.administeredDate),
        expiryDate: input.expiryDate ? new Date(input.expiryDate) : undefined,
        organizationId: req.user!.organizationId,
        branchId: input.branchId || req.user!.branchId,
      });
      await auditFromRequest(req, 'create', 'vaccinations', record._id.toString());
      res.status(201).json({ success: true, data: record });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', details: error.errors } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: error.message } });
    }
  }

  /** GET /api/vaccination/records — List patient vaccination records */
  async listRecords(req: AuthRequest, res: Response): Promise<void> {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const perPage = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const skip = (page - 1) * perPage;

    const filter: any = {
      organizationId: req.user!.organizationId,
      type: 'patient_record',
    };

    if (req.query.patientId) filter.patientId = req.query.patientId;
    if (req.query.vaccineId) filter.vaccineId = req.query.vaccineId;

    const [records, total] = await Promise.all([
      Vaccination.find(filter)
        .populate('patientId', 'firstName lastName patientId')
        .populate('administeredBy', 'firstName lastName')
        .sort({ administeredDate: -1 })
        .skip(skip).limit(perPage).lean(),
      Vaccination.countDocuments(filter),
    ]);

    res.json({ success: true, data: records, meta: { page, perPage, total } });
  }

  /** GET /api/vaccination/records/:patientId — Get patient vaccination history */
  async getPatientHistory(req: AuthRequest, res: Response): Promise<void> {
    const records = await Vaccination.find({
      organizationId: req.user!.organizationId,
      type: 'patient_record',
      patientId: req.params.patientId,
    })
      .populate('vaccineId')
      .populate('administeredBy', 'firstName lastName')
      .sort({ administeredDate: -1 })
      .lean();

    res.json({ success: true, data: records });
  }
}

export const vaccinationController = new VaccinationController();
