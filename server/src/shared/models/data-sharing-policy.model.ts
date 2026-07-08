import { Schema, model } from 'mongoose';
import { tenantPlugin } from './plugins/tenant.plugin';

const dataSharingPolicySchema = new Schema({
  sourceBranchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true },
  targetBranchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true },
  sharedModules: [{
    module: { type: String, enum: ['patients', 'appointments', 'billing', 'inventory', 'clinicalNotes', 'prescriptions', 'lab', 'radiology'] },
    canRead: { type: Boolean, default: true },
    canWrite: { type: Boolean, default: false },
    canUpdate: { type: Boolean, default: false },
    canDelete: { type: Boolean, default: false },
  }],
  isBidirectional: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

dataSharingPolicySchema.plugin(tenantPlugin);
dataSharingPolicySchema.index({ sourceBranchId: 1, targetBranchId: 1 }, { unique: true });

export const DataSharingPolicy = model('DataSharingPolicy', dataSharingPolicySchema);
