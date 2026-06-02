import { Schema, model } from 'mongoose';
import { tenantPlugin } from './plugins/tenant.plugin';

/**
 * Consultation Payment Model
 * Per-visit payment tracking with multi-mode breakdown:
 * Cash, Cheque (with bank reference), Card, Third-Party.
 * Total is auto-computed from all mode amounts.
 *
 * Collection: consultation_payments
 * Tenant: organizationId (required), branchId
 *
 * Inspired by DoliMed's per-consultation payment tracking.
 */
const consultationPaymentSchema = new Schema({
  organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
  branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true },
  visitId: { type: Schema.Types.ObjectId, ref: 'Visit', required: true },
  patientId: { type: Schema.Types.ObjectId, ref: 'Patient', required: true },
  doctorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },

  cashAmount: { type: Number, default: 0 },
  chequeAmount: { type: Number, default: 0 },
  chequeBankId: { type: Schema.Types.ObjectId, ref: 'MedicalDictionary', default: null },
  chequeNumber: { type: String, default: null },
  cardAmount: { type: Number, default: 0 },
  thirdPartyAmount: { type: Number, default: 0 },
  thirdPartyName: { type: String, default: null },
  totalAmount: { type: Number, required: true },

  paymentDate: { type: Date, default: Date.now },
  receivedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  notes: { type: String, default: null },
}, { timestamps: true });

consultationPaymentSchema.index({ organizationId: 1, visitId: 1 }, { unique: true });
consultationPaymentSchema.index({ organizationId: 1, paymentDate: -1 });
consultationPaymentSchema.index({ organizationId: 1, doctorId: 1, paymentDate: -1 });
consultationPaymentSchema.index({ organizationId: 1, patientId: 1 });

export const ConsultationPayment = model('ConsultationPayment', consultationPaymentSchema);
