import { Response } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import { HospitalExpense } from '../../shared/models/hospital-expense.model';
import { auditFromRequest } from '../../shared/services/audit.service';
import { z } from 'zod';

const createExpenseSchema = z.object({
  expenseType: z.enum([
    'utility', 'maintenance', 'equipment', 'supplies',
    'food', 'cleaning', 'security', 'transport', 'marketing',
    'insurance', 'license', 'training', 'other',
  ]),
  amount: z.number().min(0),
  description: z.string().min(2).max(500),
  expenseDate: z.string(),
  vendor: z.string().optional(),
  receiptUrl: z.string().optional(),
  approvedBy: z.string().optional(),
  branchId: z.string().optional(),
});

/**
 * Hospital Expense Controller — Admin Panel
 *
 * Track and categorize hospital operational expenses.
 * Supports vendor tracking, receipt uploads, and approval workflow.
 */
class HospitalExpenseController {
  /** POST /api/hospital-expenses — Record expense */
  async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      const input = createExpenseSchema.parse(req.body);
      const expense = await HospitalExpense.create({
        ...input,
        expenseDate: new Date(input.expenseDate),
        recordedBy: req.user!.userId,
        organizationId: req.user!.organizationId,
        branchId: input.branchId || req.user!.branchId,
      });
      await auditFromRequest(req, 'create', 'hospital_expenses', expense._id.toString());
      res.status(201).json({ success: true, data: expense });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', details: error.errors } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: error.message } });
    }
  }

  /** GET /api/hospital-expenses — List expenses with filters */
  async list(req: AuthRequest, res: Response): Promise<void> {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const perPage = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const skip = (page - 1) * perPage;

    const filter: any = { organizationId: req.user!.organizationId };

    if (req.query.expenseType) filter.expenseType = req.query.expenseType;
    if (req.query.startDate && req.query.endDate) {
      filter.expenseDate = {
        $gte: new Date(req.query.startDate as string),
        $lte: new Date(req.query.endDate as string),
      };
    }

    const [expenses, total] = await Promise.all([
      HospitalExpense.find(filter)
        .populate('recordedBy', 'firstName lastName')
        .sort({ expenseDate: -1 })
        .skip(skip).limit(perPage).lean(),
      HospitalExpense.countDocuments(filter),
    ]);

    res.json({ success: true, data: expenses, meta: { page, perPage, total } });
  }

  /** GET /api/hospital-expenses/summary — Expense summary by category */
  async getSummary(req: AuthRequest, res: Response): Promise<void> {
    const { startDate, endDate } = req.query;
    const filter: any = { organizationId: req.user!.organizationId };

    if (startDate && endDate) {
      filter.expenseDate = {
        $gte: new Date(startDate as string),
        $lte: new Date(endDate as string),
      };
    }

    const expenses = await HospitalExpense.find(filter).lean();

    const byType: Record<string, number> = {};
    let grandTotal = 0;
    for (const e of expenses) {
      byType[e.expenseType] = (byType[e.expenseType] || 0) + e.amount;
      grandTotal += e.amount;
    }

    res.json({ success: true, data: { byType, grandTotal, count: expenses.length } });
  }

  /** GET /api/hospital-expenses/:id — Get single expense */
  async getById(req: AuthRequest, res: Response): Promise<void> {
    const expense = await HospitalExpense.findOne({
      _id: req.params.id,
      organizationId: req.user!.organizationId,
    }).lean();

    if (!expense) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }
    res.json({ success: true, data: expense });
  }

  /** PATCH /api/hospital-expenses/:id/approve — Approve expense */
  async approve(req: AuthRequest, res: Response): Promise<void> {
    const expense = await HospitalExpense.findOneAndUpdate(
      { _id: req.params.id, organizationId: req.user!.organizationId, status: 'pending' },
      { status: 'approved', approvedBy: req.user!.userId, approvedAt: new Date() },
      { new: true }
    );

    if (!expense) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Pending expense not found' } });
      return;
    }

    await auditFromRequest(req, 'approve', 'hospital_expenses', expense._id.toString());
    res.json({ success: true, data: expense });
  }
}

export const hospitalExpenseController = new HospitalExpenseController();
