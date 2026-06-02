import { Response } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import { RadiologyOrder } from '../../shared/models/radiology-order.model';
import { auditFromRequest } from '../../shared/services/audit.service';
import { z } from 'zod';

const createRadiologyOrderSchema = z.object({
  patientId: z.string(),
  doctorId: z.string().optional(),
  imagingType: z.enum(['xRay', 'ctScan', 'mri', 'ultrasound', 'mammography', 'dexa', 'petScan', 'angiography', 'fluoroscopy', 'other']),
  bodyPart: z.string().optional(),
  clinicalHistory: z.string().optional(),
});

class RadiologyController {
  /** POST /api/radiology/orders */
  async createOrder(req: AuthRequest, res: Response): Promise<void> {
    try {
      const input = createRadiologyOrderSchema.parse(req.body);
      const order = await RadiologyOrder.create({
        ...input,
        organizationId: req.user!.organizationId,
        branchId: req.user!.branchId,
        doctorId: input.doctorId || req.user!.userId,
      });
      await auditFromRequest(req, 'create', 'radiology_orders', order._id.toString());
      res.status(201).json({ success: true, data: order });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', details: error.errors } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR' } });
    }
  }

  /** GET /api/radiology/orders */
  async listOrders(req: AuthRequest, res: Response): Promise<void> {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const perPage = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const skip = (page - 1) * perPage;

    const filter: any = { organizationId: req.user!.organizationId };

    if (req.query.patientId) filter.patientId = req.query.patientId;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.imagingType) filter.imagingType = req.query.imagingType;
    if (req.query.startDate && req.query.endDate) {
      filter.orderDate = {
        $gte: new Date(req.query.startDate as string),
        $lte: new Date(req.query.endDate as string),
      };
    }

    const [orders, total] = await Promise.all([
      RadiologyOrder.find(filter).sort({ orderDate: -1 }).skip(skip).limit(perPage).lean(),
      RadiologyOrder.countDocuments(filter),
    ]);

    res.json({ success: true, data: orders, meta: { page, perPage, total } });
  }

  /** GET /api/radiology/orders/:id */
  async getById(req: AuthRequest, res: Response): Promise<void> {
    const order = await RadiologyOrder.findOne({
      _id: req.params.id,
      organizationId: req.user!.organizationId,
    }).lean();

    if (!order) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }

    res.json({ success: true, data: order });
  }

  /** PATCH /api/radiology/orders/:id/status */
  async updateStatus(req: AuthRequest, res: Response): Promise<void> {
    const validStatuses = ['scheduled', 'inProgress', 'completed', 'cancelled'];
    const { status } = req.body;

    if (!validStatuses.includes(status)) {
      res.status(400).json({ success: false, error: { code: 'INVALID_STATUS', message: `Status must be one of: ${validStatuses.join(', ')}` } });
      return;
    }

    const order = await RadiologyOrder.findOneAndUpdate(
      { _id: req.params.id, organizationId: req.user!.organizationId },
      { status },
      { new: true }
    );

    if (!order) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }

    await auditFromRequest(req, 'updateStatus', 'radiology_orders', order._id.toString());
    res.json({ success: true, data: order });
  }

  /** PUT /api/radiology/orders/:id/findings */
  async recordFindings(req: AuthRequest, res: Response): Promise<void> {
    const { findings, impression, reportUrl, technicianNotes } = req.body;

    const order = await RadiologyOrder.findOneAndUpdate(
      { _id: req.params.id, organizationId: req.user!.organizationId },
      {
        findings: findings || '',
        impression: impression || '',
        reportUrl: reportUrl || '',
        technicianNotes: technicianNotes || '',
        status: 'completed',
        reportedBy: req.user!.userId,
        reportedAt: new Date(),
      },
      { new: true }
    );

    if (!order) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }

    await auditFromRequest(req, 'recordFindings', 'radiology_orders', order._id.toString());
    res.json({ success: true, data: order });
  }
}

export const radiologyController = new RadiologyController();