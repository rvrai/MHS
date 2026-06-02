import { Response } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import { RbacRole } from '../../shared/models/rbac-role.model';
import { User } from '../../shared/models/user.model';
import { auditFromRequest } from '../../shared/services/audit.service';
import { z } from 'zod';

const createRoleSchema = z.object({
  name: z.string().min(2).max(100),
  description: z.string().optional(),
  permissions: z.array(z.object({
    module: z.enum(['clinical', 'billing', 'lab', 'pharmacy', 'radiology', 'inventory', 'hr', 'patients', 'appointments', 'reports', 'settings', 'users', 'branches', 'rbac']),
    subModule: z.string().nullable().optional(),
    read: z.boolean().optional(),
    write: z.boolean().optional(),
    update: z.boolean().optional(),
    delete: z.boolean().optional(),
  })).min(1, 'At least one permission is required'),
});

class RbacController {
  /** POST /api/roles */
  async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      const input = createRoleSchema.parse(req.body);
      const role = await RbacRole.create({
        ...input,
        organizationId: req.user!.organizationId,
      });
      await auditFromRequest(req, 'create', 'rbac_roles', role._id.toString());
      res.status(201).json({ success: true, data: role });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', details: error.errors } });
        return;
      }
      if (error.code === 11000) {
        res.status(409).json({ success: false, error: { code: 'DUPLICATE_ROLE', message: 'Role name already exists' } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR' } });
    }
  }

  /** GET /api/roles */
  async list(req: AuthRequest, res: Response): Promise<void> {
    const roles = await RbacRole.find({
      organizationId: req.user!.organizationId,
    }).lean();
    res.json({ success: true, data: roles });
  }

  /** PUT /api/roles/:id */
  async update(req: AuthRequest, res: Response): Promise<void> {
    const role = await RbacRole.findOneAndUpdate(
      { _id: req.params.id, organizationId: req.user!.organizationId, isSystem: false },
      req.body,
      { new: true }
    );
    if (!role) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Role not found or is a system role' } });
      return;
    }
    await auditFromRequest(req, 'update', 'rbac_roles', role._id.toString());
    res.json({ success: true, data: role });
  }

  /** DELETE /api/roles/:id — archives role if no users assigned */
  async remove(req: AuthRequest, res: Response): Promise<void> {
    const userCount = await User.countDocuments({
      roles: req.params.id,
      organizationId: req.user!.organizationId,
      isArchived: false,
    });

    if (userCount > 0) {
      res.status(409).json({
        success: false,
        error: { code: 'ROLE_IN_USE', message: `${userCount} users are assigned this role. Reassign them first.` },
      });
      return;
    }

    const role = await RbacRole.findOneAndUpdate(
      { _id: req.params.id, organizationId: req.user!.organizationId, isSystem: false },
      { isArchived: true, archivedBy: req.user!.userId, archivedAt: new Date() },
      { new: true }
    );

    if (!role) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }

    await auditFromRequest(req, 'archive', 'rbac_roles', role._id.toString());
    res.json({ success: true, data: { message: 'Role archived' } });
  }
}

export const rbacController = new RbacController();
