import { Schema, model } from 'mongoose';
import { tenantPlugin } from './plugins/tenant.plugin';

/**
 * Billing Invoice Schema — OP/IP billing with line items.
 */
const billingInvoiceSchema = new Schema({
  patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  invoiceNumber: { type: String, required: true, trim: true },
  invoiceDate: { type: Date, default: Date.now },
  dueDate: Date,
  visitType: {
    type: String,
    enum: ['op', 'ip', 'emergency'],
    default: 'op',
  },
  items: [{
    description: String,
    category: {
      type: String,
      enum: ['consultation', 'lab', 'pharmacy', 'radiology', 'room', 'procedure', 'misc'],
    },
    referenceId: Schema.Types.ObjectId,
    quantity: { type: Number, default: 1 },
    unitPrice: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    taxRate: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
  }],
  subtotal: { type: Number, default: 0 },
  discountTotal: { type: Number, default: 0 },
  taxTotal: { type: Number, default: 0 },
  grandTotal: { type: Number, default: 0 },
  paidAmount: { type: Number, default: 0 },
  balanceAmount: { type: Number, default: 0 },
  paymentStatus: {
    type: String,
    enum: ['paid', 'partial', 'unpaid', 'refunded'],
    default: 'unpaid',
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'card', 'upi', 'insurance', 'bankTransfer', null],
    default: null,
  },
  insuranceClaimId: String,
  payments: [{
    amount: Number,
    method: String,
    reference: String,
    receivedAt: { type: Date, default: Date.now },
    receivedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  }],
  generatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

billingInvoiceSchema.plugin(tenantPlugin);

billingInvoiceSchema.index({ organizationId: 1, invoiceNumber: 1 }, { unique: true });
billingInvoiceSchema.index({ organizationId: 1, patientId: 1, invoiceDate: -1 });
billingInvoiceSchema.index({ organizationId: 1, paymentStatus: 1 });
billingInvoiceSchema.index({ organizationId: 1, invoiceDate: -1 });

export const BillingInvoice = model('BillingInvoice', billingInvoiceSchema);