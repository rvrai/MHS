import { Response } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import { Branch } from '../../shared/models/branch.model';
import { auditFromRequest } from '../../shared/services/audit.service';
import { z } from 'zod';

const createBranchSchema = z.object({
  name: z.string().min(2).max(200),
  code: z.string().min(2).max(20).regex(/^[A-Z0-9_]+$/),
  address: z.object({
    street: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    postalCode: z.string().optional(),
  }).optional(),
  contactInfo: z.object({
    phone: z.string().optional(),
    email: z.string().email().optional(),
  }).optional(),
});

class BranchController {
  /** POST /api/branches */
  async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      const input = createBranchSchema.parse(req.body);
      const branch = await Branch.create({
        ...input,
        organizationId: req.user!.organizationId,
      });

      await auditFromRequest(req, 'create', 'branches', branch._id.toString());
      res.status(201).json({ success: true, data: branch });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', details: error.errors } });
        return;
      }
      if (error.code === 11000) {
        res.status(409).json({ success: false, error: { code: 'DUPLICATE_CODE', message: 'Branch code already exists' } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed to create branch' } });
    }
  }

  /** GET /api/branches */
  async list(req: AuthRequest, res: Response): Promise<void> {
    const branches = await Branch.find({
      organizationId: req.user!.organizationId,
    }).lean();
    res.json({ success: true, data: branches });
  }

  /** PUT /api/branches/:id — Only allows updating name, address, contactInfo */
  async update(req: AuthRequest, res: Response): Promise<void> {
    // Prevent mass assignment: only allow specific fields
    const allowedUpdates: any = {};
    if (req.body.name) allowedUpdates.name = req.body.name;
    if (req.body.address) allowedUpdates.address = req.body.address;
    if (req.body.contactInfo) allowedUpdates.contactInfo = req.body.contactInfo;

    const branch = await Branch.findOneAndUpdate(
      { _id: req.params.id, organizationId: req.user!.organizationId },
      allowedUpdates,
      { new: true }
    );
    if (!branch) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }
    await auditFromRequest(req, 'update', 'branches', branch._id.toString());
    res.json({ success: true, data: branch });
  }

  /** PATCH /api/branches/:id/policies */
  async updatePolicies(req: AuthRequest, res: Response): Promise<void> {
    const branch = await Branch.findOneAndUpdate(
      { _id: req.params.id, organizationId: req.user!.organizationId },
      { dataSharingPolicies: req.body.policies },
      { new: true }
    );
    if (!branch) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }
    res.json({ success: true, data: branch });
  }
}

export const branchController = new BranchController();
