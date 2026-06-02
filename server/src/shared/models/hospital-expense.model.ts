import { Schema, model } from 'mongoose';
import { tenantPlugin } from './plugins/tenant.plugin';

/**
 * Hospital Expense Model
 * Tracks hospital operational expenses by type.
 * Supports vendor tracking, receipt uploads, and approval workflow.
 *
 * Collection: hospital_expenses
 * Tenant: organizationId (required), branchId
 */
const hospitalExpenseSchema = new Schema({
  organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
  branchId: { type: Schema.Types.ObjectId, ref: 'Branch', default: null },
  expenseType: {
    type: String,
    enum: [
      'utility', 'maintenance', 'equipment', 'supplies',
      'food', 'cleaning', 'security', 'transport', 'marketing',
      'insurance', 'license', 'training', 'other',
    ],
    required: true,
  },
  amount: { type: Number, required: true, min: 0 },
  description: { type: String, required: true },
  expenseDate: { type: Date, required: true },
  vendor: { type: String, default: null },
  receiptUrl: { type: String, default: null },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'paid'],
    default: 'pending',
  },
  recordedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  approvedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  approvedAt: { type: Date, default: null },
}, { timestamps: true });

hospitalExpenseSchema.index({ organizationId: 1, expenseDate: -1 });
hospitalExpenseSchema.index({ organizationId: 1, expenseType: 1 });
hospitalExpenseSchema.index({ organizationId: 1, status: 1 });

export const HospitalExpense = model('HospitalExpense', hospitalExpenseSchema);
