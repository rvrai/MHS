import { Schema, model } from 'mongoose';
import { tenantPlugin } from './plugins/tenant.plugin';

/**
 * Payroll Schema — Monthly salary processing.
 */
const payrollSchema = new Schema({
  employeeId: { type: Schema.Types.ObjectId, ref: 'Employee', required: true },
  month: { type: Number, required: true, min: 1, max: 12 },
  year: { type: Number, required: true },
  basicSalary: { type: Number, default: 0 },
  allowances: {
    hra: { type: Number, default: 0 },
    conveyance: { type: Number, default: 0 },
    medical: { type: Number, default: 0 },
    special: { type: Number, default: 0 },
    overtime: { type: Number, default: 0 },
    other: { type: Number, default: 0 },
  },
  deductions: {
    pf: { type: Number, default: 0 },
    tds: { type: Number, default: 0 },
    esi: { type: Number, default: 0 },
    advance: { type: Number, default: 0 },
    other: { type: Number, default: 0 },
  },
  netPayable: { type: Number, default: 0 },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid'],
    default: 'pending',
  },
  paidAt: { type: Date, default: null },
  paymentMethod: { type: String, enum: ['bankTransfer', 'cheque', 'cash', null], default: null },
  payslipGenerated: { type: Boolean, default: false },
}, { timestamps: true });

payrollSchema.plugin(tenantPlugin);

payrollSchema.index({ organizationId: 1, employeeId: 1, year: 1, month: 1 }, { unique: true });
payrollSchema.index({ organizationId: 1, paymentStatus: 1 });
payrollSchema.index({ organizationId: 1, year: 1, month: 1 });

export const Payroll = model('Payroll', payrollSchema);