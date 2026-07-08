import { Schema, model } from 'mongoose';

const reimbursementSchema = new Schema({
  organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', index: true },
  employeeId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  category: { type: String, enum: ['travel', 'medical', 'office', 'training', 'other'], default: 'other' },
  amount: { type: Number, required: true },
  description: String,
  receiptDate: Date,
  status: { type: String, enum: ['pending', 'approved', 'rejected', 'paid'], default: 'pending' },
  approvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  approvedAt: Date,
  rejectionReason: String,
  isArchived: { type: Boolean, default: false },
}, { timestamps: true });

export const Reimbursement = model('Reimbursement', reimbursementSchema);
