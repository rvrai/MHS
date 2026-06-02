import { Schema, model } from 'mongoose';
import { tenantPlugin } from './plugins/tenant.plugin';

/**
 * Leave Schema — Employee leave applications.
 */
const leaveSchema = new Schema({
  employeeId: { type: Schema.Types.ObjectId, ref: 'Employee', required: true },
  leaveType: {
    type: String,
    enum: ['sick', 'casual', 'earned', 'maternity', 'paternity', 'unpaid'],
    required: true,
  },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  totalDays: { type: Number, required: true },
  reason: String,
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'cancelled'],
    default: 'pending',
  },
  approvedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  approvedAt: { type: Date, default: null },
  rejectionReason: String,
}, { timestamps: true });

leaveSchema.plugin(tenantPlugin);

leaveSchema.index({ organizationId: 1, employeeId: 1, startDate: -1 });
leaveSchema.index({ organizationId: 1, status: 1 });
leaveSchema.index({ organizationId: 1, leaveType: 1 });

export const Leave = model('Leave', leaveSchema);