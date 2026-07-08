import { Schema, model } from 'mongoose';
import { tenantPlugin } from './plugins/tenant.plugin';

const hrComplaintSchema = new Schema({
  complainantId: { type: Schema.Types.ObjectId, ref: 'User' },
  isAnonymous: { type: Boolean, default: false },
  complaintType: { type: String, enum: ['harassment', 'discrimination', 'grievance', 'safety', 'other'], required: true },
  description: { type: String, required: true },
  status: {
    type: String,
    enum: ['submitted', 'under_review', 'investigating', 'resolved', 'closed'],
    default: 'submitted',
  },
  assignedTo: { type: Schema.Types.ObjectId, ref: 'User' },
  resolution: String,
  investigationNotes: String,
  resolvedAt: Date,
  closedAt: Date,
}, { timestamps: true });

hrComplaintSchema.plugin(tenantPlugin);

export const HrComplaint = model('HrComplaint', hrComplaintSchema);
