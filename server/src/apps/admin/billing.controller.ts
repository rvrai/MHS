import { Response } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';
import { BillingInvoice } from '../../shared/models/billing-invoice.model';
import { auditFromRequest } from '../../shared/services/audit.service';
import { z } from 'zod';

const createInvoiceSchema = z.object({
  patientId: z.string(),
  visitType: z.enum(['op', 'ip', 'emergency']).optional(),
  items: z.array(z.object({
    description: z.string(),
    category: z.enum(['consultation', 'lab', 'pharmacy', 'radiology', 'room', 'procedure', 'misc']),
    referenceId: z.string().optional(),
    quantity: z.number().min(1).optional(),
    unitPrice: z.number().min(0),
    discount: z.number().min(0).optional(),
    taxRate: z.number().min(0).optional(),
    total: z.number().min(0).optional(),
  })),
  dueDate: z.string().optional(),
});

const addPaymentSchema = z.object({
  amount: z.number().min(0),
  method: z.string(),
  reference: z.string().optional(),
});

class BillingController {
  /** POST /api/billing/invoices */
  async createInvoice(req: AuthRequest, res: Response): Promise<void> {
    try {
      const input = createInvoiceSchema.parse(req.body);

      // Calculate totals
      let subtotal = 0;
      let discountTotal = 0;
      let taxTotal = 0;

      const items = input.items.map(item => {
        const qty = item.quantity || 1;
        const lineTotal = item.total || (item.unitPrice * qty);
        const itemDiscount = item.discount || 0;
        const itemTax = lineTotal * ((item.taxRate || 0) / 100);

        subtotal += lineTotal;
        discountTotal += itemDiscount;
        taxTotal += itemTax;

        return {
          ...item,
          quantity: qty,
          total: lineTotal,
          discount: itemDiscount,
          taxRate: item.taxRate || 0,
        };
      });

      const grandTotal = subtotal - discountTotal + taxTotal;
      const invoiceNumber = `INV-${Date.now()}-${Math.random().toString(36).substring(2, 5).toUpperCase()}`;

      const invoice = await BillingInvoice.create({
        patientId: input.patientId,
        invoiceNumber,
        visitType: input.visitType || 'op',
        dueDate: input.dueDate ? new Date(input.dueDate) : undefined,
        items,
        subtotal,
        discountTotal,
        taxTotal,
        grandTotal,
        balanceAmount: grandTotal,
        organizationId: req.user!.organizationId,
        branchId: req.user!.branchId,
        generatedBy: req.user!.userId,
      });

      await auditFromRequest(req, 'create', 'invoices', invoice._id.toString());
      res.status(201).json({ success: true, data: invoice });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', details: error.errors } });
        return;
      }
      if (error.code === 11000) {
        res.status(409).json({ success: false, error: { code: 'DUPLICATE_INVOICE', message: 'Invoice number already exists' } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR' } });
    }
  }

  /** GET /api/billing/invoices */
  async list(req: AuthRequest, res: Response): Promise<void> {
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const perPage = Math.min(100, Math.max(1, parseInt(req.query.limit as string) || 20));
    const skip = (page - 1) * perPage;

    const filter: any = { organizationId: req.user!.organizationId };

    if (req.query.patientId) filter.patientId = req.query.patientId;
    if (req.query.paymentStatus) filter.paymentStatus = req.query.paymentStatus;
    if (req.query.visitType) filter.visitType = req.query.visitType;
    if (req.query.startDate && req.query.endDate) {
      filter.invoiceDate = {
        $gte: new Date(req.query.startDate as string),
        $lte: new Date(req.query.endDate as string),
      };
    }

    const [invoices, total] = await Promise.all([
      BillingInvoice.find(filter).sort({ invoiceDate: -1 }).skip(skip).limit(perPage).lean(),
      BillingInvoice.countDocuments(filter),
    ]);

    res.json({ success: true, data: invoices, meta: { page, perPage, total } });
  }

  /** GET /api/billing/invoices/:id */
  async getById(req: AuthRequest, res: Response): Promise<void> {
    const invoice = await BillingInvoice.findOne({
      _id: req.params.id,
      organizationId: req.user!.organizationId,
    }).lean();

    if (!invoice) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }

    res.json({ success: true, data: invoice });
  }

  /** POST /api/billing/invoices/:id/payment */
  async recordPayment(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { amount, method, reference } = addPaymentSchema.parse(req.body);

      const invoice = await BillingInvoice.findOne({
        _id: req.params.id,
        organizationId: req.user!.organizationId,
      });

      if (!invoice) {
        res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
        return;
      }

      invoice.payments.push({
        amount,
        method,
        reference: reference || '',
        receivedAt: new Date(),
        receivedBy: req.user!.userId as any,
      });

      invoice.paidAmount = invoice.payments.reduce((sum, p) => sum + p.amount, 0);
      invoice.balanceAmount = Math.max(0, invoice.grandTotal - invoice.paidAmount);

      if (invoice.balanceAmount <= 0) {
        invoice.paymentStatus = 'paid';
      } else if (invoice.paidAmount > 0) {
        invoice.paymentStatus = 'partial';
      }

      await invoice.save();
      await auditFromRequest(req, 'recordPayment', 'invoices', invoice._id.toString());
      res.json({ success: true, data: invoice });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', details: error.errors } });
        return;
      }
      res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR' } });
    }
  }

  /** GET /api/billing/outstanding */
  async getOutstanding(req: AuthRequest, res: Response): Promise<void> {
    const invoices = await BillingInvoice.find({
      organizationId: req.user!.organizationId,
      paymentStatus: { $in: ['unpaid', 'partial'] },
    }).sort({ invoiceDate: -1 }).lean();

    const totalOutstanding = invoices.reduce((sum, inv) => sum + inv.balanceAmount, 0);

    res.json({
      success: true,
      data: { invoices, totalOutstanding, count: invoices.length },
    });
  }

  /** GET /api/billing/invoices/:id/receipt */
  async generateReceipt(req: AuthRequest, res: Response): Promise<void> {
    const invoice = await BillingInvoice.findOne({
      _id: req.params.id,
      organizationId: req.user!.organizationId,
    }).lean();

    if (!invoice) {
      res.status(404).json({ success: false, error: { code: 'NOT_FOUND' } });
      return;
    }

    res.json({
      success: true,
      data: {
        receiptNumber: `RCP-${invoice.invoiceNumber}`,
        invoiceNumber: invoice.invoiceNumber,
        date: invoice.invoiceDate,
        patientId: invoice.patientId,
        items: invoice.items,
        subtotal: invoice.subtotal,
        discountTotal: invoice.discountTotal,
        taxTotal: invoice.taxTotal,
        grandTotal: invoice.grandTotal,
        paidAmount: invoice.paidAmount,
        balanceAmount: invoice.balanceAmount,
        payments: invoice.payments,
      },
    });
  }
}

export const billingController = new BillingController();