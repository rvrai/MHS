import { Response } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import { Supplier } from '../../shared/models/supplier.model';
import { auditFromRequest } from '../../shared/services/audit.service';
import { z } from 'zod';

const createSupplierSchema = z.object({
  name: z.string().min(2).max(200),
  code: z.string().min(2).max(20),
  contactPerson: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional(),
  address: z.object({
    street: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    postalCode: z.string().optional(),
    country: z.string().optional(),
  }).optional(),
  gstNumber: z.string().optional(),
  paymentTerms: z.string().optional(),
  isActive: z.boolean().optional(),
  suppliedCategories: z.array(z.string()).optional(),
});

const updateSupplierSchema = createSupplierSchema.partial();

class SupplierController {
  /** POST /api/suppliers */
  async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      const input = createSupplierSchema.parse(req.body);
      const supplier = await Supplier.create({
        ...input,
        code: input.code.toUpperCase(),
        organizationId: req.user!.organizationId,
      });
      await auditFromRequest(req, 'create', 'suppliers', supplier._id.toString());
      res.status(201).json({ success: true, data: supplier });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', details: error.errors } });
        return;
      }
      if (error.code === 11000) {
        res.status(409).json({ success: false, error: { code: 'DUPLICATE_CODE', message: 'Supplier code already exists' } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR' } });
    }
  }

  /** GET /api/suppliers */
  async list(req: AuthRequest, res: Response): Promise<void> {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const perPage = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const skip = (page - 1) * perPage;

    const filter: any = { organizationId: req.user!.organizationId };

    if (req.query.search) {
      filter.$or = [
        { name: { $regex: req.query.search, $options: 'i' } },
        { code: { $regex: req.query.search, $options: 'i' } },
      ];
    }
    if (req.query.isActive !== undefined) {
      filter.isActive = req.query.isActive === 'true';
    }

    const [suppliers, total] = await Promise.all([
      Supplier.find(filter).sort({ name: 1 }).skip(skip).limit(perPage).lean(),
      Supplier.countDocuments(filter),
    ]);

    res.json({ success: true, data: suppliers, meta: { page, perPage, total } });
  }

  /** GET /api/suppliers/:id */
  async getById(req: AuthRequest, res: Response): Promise<void> {
    const supplier = await Supplier.findOne({
      _id: req.params.id,
      organizationId: req.user!.organizationId,
    }).lean();

    if (!supplier) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }

    res.json({ success: true, data: supplier });
  }

  /** PUT /api/suppliers/:id */
  async update(req: AuthRequest, res: Response): Promise<void> {
    try {
      const input = updateSupplierSchema.parse(req.body);
      const updateData: any = { ...input };
      if (input.code) updateData.code = input.code.toUpperCase();

      const supplier = await Supplier.findOneAndUpdate(
        { _id: req.params.id, organizationId: req.user!.organizationId },
        updateData,
        { new: true }
      );

      if (!supplier) {
        res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
        return;
      }

      await auditFromRequest(req, 'update', 'suppliers', supplier._id.toString());
      res.json({ success: true, data: supplier });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', details: error.errors } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR' } });
    }
  }
}

export const supplierController = new SupplierController();