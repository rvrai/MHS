import { Response } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import { ConsultationPayment } from '../../shared/models/consultation-payment.model';
import { auditFromRequest } from '../../shared/services/audit.service';
import { z } from 'zod';

const createPaymentSchema = z.object({
  visitId: z.string(),
  patientId: z.string(),
  doctorId: z.string(),
  cashAmount: z.number().min(0).optional(),
  chequeAmount: z.number().min(0).optional(),
  chequeBankId: z.string().optional(),
  chequeNumber: z.string().optional(),
  cardAmount: z.number().min(0).optional(),
  thirdPartyAmount: z.number().min(0).optional(),
  thirdPartyName: z.string().optional(),
  paymentDate: z.string().optional(),
  notes: z.string().optional(),
  branchId: z.string().optional(),
});

/**
 * Consultation Payment Controller — Admin Panel
 *
 * Per-visit payment tracking with multi-mode breakdown:
 * Cash, Cheque (with bank reference), Card, Third-Party.
 * Total is auto-computed from all mode amounts.
 * Inspired by DoliMed's per-consultation payment model.
 */
class ConsultationPaymentController {
  /** POST /api/consultation-payments — Record a consultation payment */
  async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      const input = createPaymentSchema.parse(req.body);

      // Auto-compute total from all payment modes
      const totalAmount =
        (input.cashAmount || 0) +
        (input.chequeAmount || 0) +
        (input.cardAmount || 0) +
        (input.thirdPartyAmount || 0);

      if (totalAmount <= 0) {
        res.status(400).json({
          success: false,
          error: { code: 'INVALID_AMOUNT', message: 'Total payment amount must be greater than zero' },
        });
        return;
      }

      // Check for existing payment for this visit (one payment per visit)
      const existing = await ConsultationPayment.findOne({
        visitId: input.visitId,
        organizationId: req.user!.organizationId,
      });
      if (existing) {
        res.status(409).json({
          success: false,
          error: { code: 'DUPLICATE_PAYMENT', message: 'Payment already recorded for this visit' },
        });
        return;
      }

      const payment = await ConsultationPayment.create({
        ...input,
        totalAmount,
        paymentDate: input.paymentDate ? new Date(input.paymentDate) : new Date(),
        receivedBy: req.user!.userId,
        organizationId: req.user!.organizationId,
        branchId: input.branchId || req.user!.branchId,
      });

      await auditFromRequest(req, 'create', 'consultation_payments', payment._id.toString());
      res.status(201).json({ success: true, data: payment });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', details: error.errors } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: error.message } });
    }
  }

  /** GET /api/consultation-payments — List payments with filters */
  async list(req: AuthRequest, res: Response): Promise<void> {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const perPage = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const skip = (page - 1) * perPage;

    const filter: any = { organizationId: req.user!.organizationId };

    if (req.query.doctorId) filter.doctorId = req.query.doctorId;
    if (req.query.patientId) filter.patientId = req.query.patientId;
    if (req.query.visitId) filter.visitId = req.query.visitId;
    if (req.query.startDate && req.query.endDate) {
      filter.paymentDate = {
        $gte: new Date(req.query.startDate as string),
        $lte: new Date(req.query.endDate as string),
      };
    }

    const [payments, total] = await Promise.all([
      ConsultationPayment.find(filter)
        .populate('patientId', 'firstName lastName patientId')
        .populate('doctorId', 'firstName lastName')
        .populate('visitId', 'visitType visitStatus scheduledAt')
        .sort({ paymentDate: -1 })
        .skip(skip).limit(perPage).lean(),
      ConsultationPayment.countDocuments(filter),
    ]);

    res.json({ success: true, data: payments, meta: { page, perPage, total } });
  }

  /** GET /api/consultation-payments/summary — Daily collection summary */
  async getDailySummary(req: AuthRequest, res: Response): Promise<void> {
    const { date, startDate, endDate } = req.query;
    const filter: any = { organizationId: req.user!.organizationId };

    if (date) {
      const d = new Date(date as string);
      const nextDay = new Date(d);
      nextDay.setDate(nextDay.getDate() + 1);
      filter.paymentDate = { $gte: d, $lt: nextDay };
    } else if (startDate && endDate) {
      filter.paymentDate = {
        $gte: new Date(startDate as string),
        $lte: new Date(endDate as string),
      };
    }

    if (req.query.doctorId) filter.doctorId = req.query.doctorId;

    const payments = await ConsultationPayment.find(filter).lean();

    const summary = {
      totalCash: payments.reduce((s, p) => s + (p.cashAmount || 0), 0),
      totalCheque: payments.reduce((s, p) => s + (p.chequeAmount || 0), 0),
      totalCard: payments.reduce((s, p) => s + (p.cardAmount || 0), 0),
      totalThirdParty: payments.reduce((s, p) => s + (p.thirdPartyAmount || 0), 0),
      grandTotal: payments.reduce((s, p) => s + p.totalAmount, 0),
      paymentCount: payments.length,
    };

    res.json({ success: true, data: summary });
  }

  /** GET /api/consultation-payments/:id — Get single payment */
  async getById(req: AuthRequest, res: Response): Promise<void> {
    const payment = await ConsultationPayment.findOne({
      _id: req.params.id,
      organizationId: req.user!.organizationId,
    })
      .populate('patientId', 'firstName lastName patientId')
      .populate('doctorId', 'firstName lastName')
      .lean();

    if (!payment) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }
    res.json({ success: true, data: payment });
  }
}

export const consultationPaymentController = new ConsultationPaymentController();
