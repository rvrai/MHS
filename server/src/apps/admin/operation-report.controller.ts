import { Response } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import { OperationReport } from '../../shared/models/operation-report.model';
import { auditFromRequest } from '../../shared/services/audit.service';
import { z } from 'zod';

const createOperationReportSchema = z.object({
  patientId: z.string(),
  primarySurgeonId: z.string(),
  assistingDoctors: z.array(z.string()).optional(),
  operationDate: z.string(),
  operationType: z.string().min(2),
  status: z.enum(['scheduled', 'in_progress', 'completed', 'cancelled']).optional(),
  preOpNotes: z.string().optional(),
  intraOpNotes: z.string().optional(),
  postOpNotes: z.string().optional(),
  complications: z.string().optional(),
  anesthesiaType: z.string().optional(),
  branchId: z.string().optional(),
});

/**
 * Operation Report Controller — Admin Panel
 *
 * CRUD for operation reports linked to patients and surgeons.
 * Supports multiple assisting doctors, status workflow, and pre/intra/post-op notes.
 * Inspired by hospitalMS operation report model and DanpheEMR OT module.
 */
class OperationReportController {
  /** POST /api/operation-reports — Create operation report */
  async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      const input = createOperationReportSchema.parse(req.body);
      const report = await OperationReport.create({
        ...input,
        operationDate: new Date(input.operationDate),
        status: input.status || 'scheduled',
        organizationId: req.user!.organizationId,
        branchId: input.branchId || req.user!.branchId,
      });
      await auditFromRequest(req, 'create', 'operation_reports', report._id.toString());
      res.status(201).json({ success: true, data: report });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', details: error.errors } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: error.message } });
    }
  }

  /** GET /api/operation-reports — List operation reports with filters */
  async list(req: AuthRequest, res: Response): Promise<void> {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const perPage = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const skip = (page - 1) * perPage;

    const filter: any = { organizationId: req.user!.organizationId };

    if (req.query.patientId) filter.patientId = req.query.patientId;
    if (req.query.primarySurgeonId) filter.primarySurgeonId = req.query.primarySurgeonId;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.startDate && req.query.endDate) {
      filter.operationDate = {
        $gte: new Date(req.query.startDate as string),
        $lte: new Date(req.query.endDate as string),
      };
    }

    const [reports, total] = await Promise.all([
      OperationReport.find(filter)
        .populate('patientId', 'firstName lastName patientId')
        .populate('primarySurgeonId', 'firstName lastName')
        .populate('assistingDoctors', 'firstName lastName')
        .sort({ operationDate: -1 })
        .skip(skip).limit(perPage).lean(),
      OperationReport.countDocuments(filter),
    ]);

    res.json({ success: true, data: reports, meta: { page, perPage, total } });
  }

  /** GET /api/operation-reports/:id — Get single operation report */
  async getById(req: AuthRequest, res: Response): Promise<void> {
    const report = await OperationReport.findOne({
      _id: req.params.id,
      organizationId: req.user!.organizationId,
    })
      .populate('patientId', 'firstName lastName patientId dateOfBirth gender')
      .populate('primarySurgeonId', 'firstName lastName')
      .populate('assistingDoctors', 'firstName lastName')
      .lean();

    if (!report) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Operation report not found' } });
      return;
    }
    res.json({ success: true, data: report });
  }

  /** PATCH /api/operation-reports/:id/status — Update operation status */
  async updateStatus(req: AuthRequest, res: Response): Promise<void> {
    const { status } = req.body;
    if (!['scheduled', 'in_progress', 'completed', 'cancelled'].includes(status)) {
      res.status(400).json({ success: false, error: { code: 'INVALID_STATUS', message: 'Invalid status' } });
      return;
    }

    const report = await OperationReport.findOneAndUpdate(
      { _id: req.params.id, organizationId: req.user!.organizationId },
      { status },
      { new: true }
    );

    if (!report) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }

    await auditFromRequest(req, 'updateStatus', 'operation_reports', report._id.toString());
    res.json({ success: true, data: report });
  }

  /** PUT /api/operation-reports/:id — Update operation report details */
  async update(req: AuthRequest, res: Response): Promise<void> {
    const updates: any = {};
    const allowedFields = [
      'operationType', 'preOpNotes', 'intraOpNotes', 'postOpNotes',
      'complications', 'anesthesiaType', 'primarySurgeonId', 'assistingDoctors',
    ];
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }
    if (req.body.operationDate) updates.operationDate = new Date(req.body.operationDate);

    const report = await OperationReport.findOneAndUpdate(
      { _id: req.params.id, organizationId: req.user!.organizationId },
      updates,
      { new: true }
    );

    if (!report) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }

    await auditFromRequest(req, 'update', 'operation_reports', report._id.toString());
    res.json({ success: true, data: report });
  }
}

export const operationReportController = new OperationReportController();
