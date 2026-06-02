import { Response } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import { WardRequisition } from '../../shared/models/ward-requisition.model';
import { InventoryItem } from '../../shared/models/inventory-item.model';
import { auditFromRequest } from '../../shared/services/audit.service';
import { z } from 'zod';

const createRequisitionSchema = z.object({
  wardName: z.string().min(2),
  departmentId: z.string().optional(),
  items: z.array(z.object({
    inventoryItemId: z.string(),
    itemName: z.string(),
    requestedQuantity: z.number().min(1),
    unit: z.string().optional(),
  })),
  priority: z.enum(['low', 'normal', 'high', 'emergency']).optional(),
  notes: z.string().optional(),
  branchId: z.string().optional(),
});

/**
 * Ward Supply Controller — Admin Panel
 *
 * Manages ward-level inventory:
 * - Ward requisitions (requests from wards to main store)
 * - Ward dispatches (items sent to wards)
 * - Ward consumption tracking
 * - Ward stock returns
 *
 * Inspired by DanpheEMR WardSupply module.
 */
class WardSupplyController {
  /** POST /api/ward-supply/requisitions — Create ward requisition */
  async createRequisition(req: AuthRequest, res: Response): Promise<void> {
    try {
      const input = createRequisitionSchema.parse(req.body);
      const requisition = await WardRequisition.create({
        ...input,
        requestedBy: req.user!.userId,
        status: 'pending',
        organizationId: req.user!.organizationId,
        branchId: input.branchId || req.user!.branchId,
      });
      await auditFromRequest(req, 'create', 'ward_requisitions', requisition._id.toString());
      res.status(201).json({ success: true, data: requisition });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', details: error.errors } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: error.message } });
    }
  }

  /** GET /api/ward-supply/requisitions — List ward requisitions */
  async listRequisitions(req: AuthRequest, res: Response): Promise<void> {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const perPage = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const skip = (page - 1) * perPage;

    const filter: any = { organizationId: req.user!.organizationId };

    if (req.query.status) filter.status = req.query.status;
    if (req.query.wardName) filter.wardName = { $regex: req.query.wardName, $options: 'i' };
    if (req.query.priority) filter.priority = req.query.priority;

    const [requisitions, total] = await Promise.all([
      WardRequisition.find(filter)
        .populate('requestedBy', 'firstName lastName')
        .sort({ createdAt: -1 })
        .skip(skip).limit(perPage).lean(),
      WardRequisition.countDocuments(filter),
    ]);

    res.json({ success: true, data: requisitions, meta: { page, perPage, total } });
  }

  /** GET /api/ward-supply/requisitions/:id — Get single requisition */
  async getRequisitionById(req: AuthRequest, res: Response): Promise<void> {
    const requisition = await WardRequisition.findOne({
      _id: req.params.id,
      organizationId: req.user!.organizationId,
    })
      .populate('requestedBy', 'firstName lastName')
      .populate('approvedBy', 'firstName lastName')
      .lean();

    if (!requisition) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }
    res.json({ success: true, data: requisition });
  }

  /** PATCH /api/ward-supply/requisitions/:id/approve — Approve ward requisition */
  async approveRequisition(req: AuthRequest, res: Response): Promise<void> {
    const requisition = await WardRequisition.findOneAndUpdate(
      {
        _id: req.params.id,
        organizationId: req.user!.organizationId,
        status: 'pending',
      },
      {
        status: 'approved',
        approvedBy: req.user!.userId,
        approvedAt: new Date(),
      },
      { new: true }
    );

    if (!requisition) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Pending requisition not found' } });
      return;
    }

    await auditFromRequest(req, 'approve', 'ward_requisitions', requisition._id.toString());
    res.json({ success: true, data: requisition });
  }

  /** PATCH /api/ward-supply/requisitions/:id/dispatch — Dispatch items to ward */
  async dispatchRequisition(req: AuthRequest, res: Response): Promise<void> {
    const requisition = await WardRequisition.findOne({
      _id: req.params.id,
      organizationId: req.user!.organizationId,
      status: 'approved',
    });

    if (!requisition) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Approved requisition not found' } });
      return;
    }

    // Deduct from inventory for each dispatched item
    for (const item of requisition.items) {
      if (item.inventoryItemId) {
        await InventoryItem.findByIdAndUpdate(item.inventoryItemId, {
          $inc: { quantityOnHand: -item.requestedQuantity },
        });
      }
    }

    requisition.status = 'dispatched';
    requisition.dispatchedBy = req.user!.userId as any;
    requisition.dispatchedAt = new Date();
    await requisition.save();

    await auditFromRequest(req, 'dispatch', 'ward_requisitions', requisition._id.toString());
    res.json({ success: true, data: requisition });
  }

  /** PATCH /api/ward-supply/requisitions/:id/reject — Reject ward requisition */
  async rejectRequisition(req: AuthRequest, res: Response): Promise<void> {
    const { reason } = req.body;
    const requisition = await WardRequisition.findOneAndUpdate(
      {
        _id: req.params.id,
        organizationId: req.user!.organizationId,
        status: 'pending',
      },
      {
        status: 'rejected',
        rejectionReason: reason || 'No reason provided',
        rejectedBy: req.user!.userId,
        rejectedAt: new Date(),
      },
      { new: true }
    );

    if (!requisition) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }

    await auditFromRequest(req, 'reject', 'ward_requisitions', requisition._id.toString());
    res.json({ success: true, data: requisition });
  }

  /** GET /api/ward-supply/stock — Get ward-level stock overview */
  async getWardStock(req: AuthRequest, res: Response): Promise<void> {
    const filter: any = { organizationId: req.user!.organizationId };

    if (req.query.wardName) {
      filter.wardName = { $regex: req.query.wardName, $options: 'i' };
    }

    // Aggregate inventory by ward/location
    const items = await InventoryItem.find({
      organizationId: req.user!.organizationId,
      location: { $exists: true, $ne: null },
    }).select('itemName itemCode quantityOnHand location category').lean();

    const byWard: Record<string, any[]> = {};
    for (const item of items) {
      const ward = item.location || 'Unassigned';
      if (!byWard[ward]) byWard[ward] = [];
      byWard[ward].push(item);
    }

    res.json({ success: true, data: byWard });
  }
}

export const wardSupplyController = new WardSupplyController();
