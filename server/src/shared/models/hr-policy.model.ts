import { Schema, model } from 'mongoose';
import { tenantPlugin } from './plugins/tenant.plugin';

const hrPolicySchema = new Schema({
  title: { type: String, required: true },
  version: { type: Number, default: 1 },
  content: { type: String, required: true },
  category: { type: String, enum: ['general', 'code_of_conduct', 'safety', 'leave', 'attendance', 'compensation', 'benefits', 'other'] },
  isPublished: { type: Boolean, default: false },
  publishedAt: Date,
  targetDepartments: [{ type: String }],
  acknowledgments: [{
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    acknowledgedAt: { type: Date, default: Date.now },
    version: Number,
  }],
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

hrPolicySchema.plugin(tenantPlugin);

export const HrPolicy = model('HrPolicy', hrPolicySchema);
