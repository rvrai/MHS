import { Schema, model } from 'mongoose';

/**
 * Branch Schema — represents a physical hospital location within an organization.
 * Each branch can have its own admins, staff, rooms, and data sharing policies.
 */
const branchSchema = new Schema({
  organizationId: {
    type: Schema.Types.ObjectId,
    ref: 'Organization',
    required: true,
  },
  name: { type: String, required: true, trim: true, maxlength: 200 },
  code: { type: String, required: true, uppercase: true, trim: true },
  address: {
    street: String,
    city: String,
    state: String,
    postalCode: String,
    country: { type: String, default: 'IN' },
  },
  contactInfo: {
    phone: String,
    email: String,
    website: String,
  },
  dataSharingPolicies: [{
    targetBranchId: { type: Schema.Types.ObjectId, ref: 'Branch' },
    permissions: {
      read: { type: Boolean, default: false },
      write: { type: Boolean, default: false },
      update: { type: Boolean, default: false },
      delete: { type: Boolean, default: false },
    },
  }],
  isArchived: { type: Boolean, default: false },
  archivedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  archivedAt: Date,
}, { timestamps: true });

branchSchema.index({ organizationId: 1, isArchived: 1 });
branchSchema.index({ organizationId: 1, code: 1 }, { unique: true });
branchSchema.index({ 'dataSharingPolicies.targetBranchId': 1 });

export const Branch = model('Branch', branchSchema);
