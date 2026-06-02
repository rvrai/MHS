import { Response } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import { Drug } from '../../shared/models/drug.model';
import { Prescription } from '../../shared/models/prescription.model';
import { auditFromRequest } from '../../shared/services/audit.service';
import { z } from 'zod';

const createDrugSchema = z.object({
  genericName: z.string().min(2).max(200),
  brandName: z.string().optional(),
  category: z.enum(['antibiotic', 'analgesic', 'antipyretic', 'antiInflammatory', 'antihistamine',
    'antacid', 'antiemetic', 'antifungal', 'antiviral', 'antihypertensive', 'antidiabetic',
    'cardiac', 'respiratory', 'cns', 'hormone', 'vitamin', 'vaccine', 'surgical', 'other']),
  dosageForm: z.enum(['tablet', 'capsule', 'syrup', 'injection', 'ointment', 'cream', 'drops', 'inhaler', 'spray', 'suppository', 'other']),
  strength: z.string().optional(),
  manufacturer: z.string().optional(),
  unitPrice: z.number().min(0),
  sellingPrice: z.number().min(0),
  minStockLevel: z.number().optional(),
  currentStock: z.number().optional(),
  expiryDate: z.string().optional(),
  batchNumber: z.string().optional(),
  isControlledSubstance: z.boolean().optional(),
  requiresPrescription: z.boolean().optional(),
});

const updateDrugSchema = createDrugSchema.partial();

class PharmacyController {
  // === Drug Management ===

  /** POST /api/pharmacy/drugs */
  async createDrug(req: AuthRequest, res: Response): Promise<void> {
    try {
      const input = createDrugSchema.parse(req.body);
      const drug = await Drug.create({
        ...input,
        expiryDate: input.expiryDate ? new Date(input.expiryDate) : undefined,
        organizationId: req.user!.organizationId,
        branchId: req.user!.branchId,
      });
      await auditFromRequest(req, 'create', 'drugs', drug._id.toString());
      res.status(201).json({ success: true, data: drug });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', details: error.errors } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR' } });
    }
  }

  /** GET /api/pharmacy/drugs */
  async listDrugs(req: AuthRequest, res: Response): Promise<void> {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const perPage = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const skip = (page - 1) * perPage;

    const filter: any = { organizationId: req.user!.organizationId };

    if (req.query.search) {
      filter.$or = [
        { genericName: { $regex: req.query.search, $options: 'i' } },
        { brandName: { $regex: req.query.search, $options: 'i' } },
      ];
    }
    if (req.query.category) filter.category = req.query.category;
    if (req.query.expiringBefore) {
      filter.expiryDate = { $lte: new Date(req.query.expiringBefore as string) };
    }
    if (req.query.lowStock === 'true') {
      filter.$expr = { $lte: ['$currentStock', '$minStockLevel'] };
    }

    const [drugs, total] = await Promise.all([
      Drug.find(filter).sort({ genericName: 1 }).skip(skip).limit(perPage).lean(),
      Drug.countDocuments(filter),
    ]);

    res.json({ success: true, data: drugs, meta: { page, perPage, total } });
  }

  /** GET /api/pharmacy/drugs/:id */
  async getDrugById(req: AuthRequest, res: Response): Promise<void> {
    const drug = await Drug.findOne({
      _id: req.params.id,
      organizationId: req.user!.organizationId,
    }).lean();

    if (!drug) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }

    res.json({ success: true, data: drug });
  }

  /** PUT /api/pharmacy/drugs/:id */
  async updateDrug(req: AuthRequest, res: Response): Promise<void> {
    try {
      const input = updateDrugSchema.parse(req.body);
      const updateData: any = { ...input };
      if (input.expiryDate) updateData.expiryDate = new Date(input.expiryDate);

      const drug = await Drug.findOneAndUpdate(
        { _id: req.params.id, organizationId: req.user!.organizationId },
        updateData,
        { new: true }
      );

      if (!drug) {
        res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
        return;
      }

      await auditFromRequest(req, 'update', 'drugs', drug._id.toString());
      res.json({ success: true, data: drug });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', details: error.errors } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR' } });
    }
  }

  /** PATCH /api/pharmacy/drugs/:id/stock */
  async adjustStock(req: AuthRequest, res: Response): Promise<void> {
    const delta = parseInt(req.body.delta);
    if (isNaN(delta)) {
      res.status(400).json({ success: false, error: { code: 'INVALID_DELTA', message: 'delta must be a number' } });
      return;
    }

    const drug = await Drug.findOneAndUpdate(
      { _id: req.params.id, organizationId: req.user!.organizationId },
      { $inc: { currentStock: delta }, lastRestockedAt: delta > 0 ? new Date() : undefined },
      { new: true }
    );

    if (!drug) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }

    await auditFromRequest(req, 'adjustStock', 'drugs', drug._id.toString());
    res.json({ success: true, data: drug });
  }

  // === Dispensing ===

  /** POST /api/pharmacy/dispense/:prescriptionId */
  async dispensePrescription(req: AuthRequest, res: Response): Promise<void> {
    const prescription = await Prescription.findOne({
      _id: req.params.prescriptionId,
      organizationId: req.user!.organizationId,
    });

    if (!prescription) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }

    if (prescription.pharmacyStatus === 'dispensed') {
      res.status(409).json({ success: false, error: { code: 'ALREADY_DISPENSED', message: 'Prescription already dispensed' } });
      return;
    }

    // Attempt to reduce drug stocks
    const results = [];
    for (const med of prescription.medications) {
      const drug = await Drug.findOneAndUpdate(
        {
          organizationId: req.user!.organizationId,
          $or: [
            { genericName: { $regex: new RegExp(med.drugName, 'i') } },
            { brandName: { $regex: new RegExp(med.drugName, 'i') } },
          ],
          currentStock: { $gte: med.quantity },
        },
        { $inc: { currentStock: -med.quantity } },
        { new: true }
      );

      results.push({ drugName: med.drugName, dispensed: !!drug, drugId: drug?._id });
    }

    const allDispensed = results.every(r => r.dispensed);
    prescription.pharmacyStatus = allDispensed ? 'dispensed' : 'partial';
    await prescription.save();

    await auditFromRequest(req, 'dispense', 'prescriptions', prescription._id.toString());
    res.json({ success: true, data: { prescription, dispensingResults: results } });
  }

  /** GET /api/pharmacy/dispensing */
  async getDispensingHistory(req: AuthRequest, res: Response): Promise<void> {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const perPage = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const skip = (page - 1) * perPage;

    const filter: any = {
      organizationId: req.user!.organizationId,
      pharmacyStatus: { $ne: 'pending' },
    };

    const [prescriptions, total] = await Promise.all([
      Prescription.find(filter).sort({ updatedAt: -1 }).skip(skip).limit(perPage).lean(),
      Prescription.countDocuments(filter),
    ]);

    res.json({ success: true, data: prescriptions, meta: { page, perPage, total } });
  }
}

export const pharmacyController = new PharmacyController();