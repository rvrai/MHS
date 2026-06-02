import { Response } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import { Facility } from '../../shared/models/facility.model';
import { auditFromRequest } from '../../shared/services/audit.service';
import { z } from 'zod';

const createFacilitySchema = z.object({
  name: z.string().min(2).max(200),
  category: z.enum([
    'diagnostics', 'pharmacy', 'cafeteria', 'parking',
    'ambulance', 'blood_bank', 'physiotherapy', 'other',
  ]),
  description: z.string().optional(),
  location: z.string().optional(),
  timings: z.string().optional(),
  contactNumber: z.string().optional(),
  isActive: z.boolean().optional(),
  branchId: z.string().optional(),
});

/**
 * Facility Controller — Admin Panel
 *
 * CRUD for hospital facilities (diagnostics, pharmacy, cafeteria, parking,
 * ambulance, blood bank, physiotherapy, other).
 * Used by Customer Panel for facility browsing.
 */
class FacilityController {
  /** POST /api/facilities — Create a facility */
  async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      const input = createFacilitySchema.parse(req.body);
      const facility = await Facility.create({
        ...input,
        organizationId: req.user!.organizationId,
        branchId: input.branchId || req.user!.branchId,
      });
      await auditFromRequest(req, 'create', 'facilities', facility._id.toString());
      res.status(201).json({ success: true, data: facility });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', details: error.errors } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: error.message } });
    }
  }

  /** GET /api/facilities — List facilities */
  async list(req: AuthRequest, res: Response): Promise<void> {
    const filter: any = { organizationId: req.user!.organizationId };

    if (req.query.category) filter.category = req.query.category;
    if (req.query.branchId) filter.branchId = req.query.branchId;
    if (req.query.isActive === 'true') filter.isActive = true;
    else if (req.query.isActive === 'false') filter.isActive = false;

    const facilities = await Facility.find(filter).sort({ name: 1 }).lean();
    res.json({ success: true, data: facilities });
  }

  /** GET /api/facilities/:id — Get facility by ID */
  async getById(req: AuthRequest, res: Response): Promise<void> {
    const facility = await Facility.findOne({
      _id: req.params.id,
      organizationId: req.user!.organizationId,
    }).lean();

    if (!facility) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Facility not found' } });
      return;
    }
    res.json({ success: true, data: facility });
  }

  /** PUT /api/facilities/:id — Update facility */
  async update(req: AuthRequest, res: Response): Promise<void> {
    const allowedFields = [
      'name', 'category', 'description', 'location',
      'timings', 'contactNumber', 'isActive',
    ];
    const updates: any = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }

    const facility = await Facility.findOneAndUpdate(
      { _id: req.params.id, organizationId: req.user!.organizationId },
      updates,
      { new: true }
    );

    if (!facility) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }

    await auditFromRequest(req, 'update', 'facilities', facility._id.toString());
    res.json({ success: true, data: facility });
  }

  /** DELETE /api/facilities/:id — Archive facility (soft delete) */
  async remove(req: AuthRequest, res: Response): Promise<void> {
    const facility = await Facility.findOneAndUpdate(
      { _id: req.params.id, organizationId: req.user!.organizationId },
      { isArchived: true, archivedBy: req.user!.userId, archivedAt: new Date() },
      { new: true }
    );

    if (!facility) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }

    await auditFromRequest(req, 'archive', 'facilities', facility._id.toString());
    res.json({ success: true, data: { message: 'Facility archived' } });
  }
}

export const facilityController = new FacilityController();
