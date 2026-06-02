import { Schema, model } from 'mongoose';

/**
 * RBAC Role Schema
 * Defines granular permissions for a role within an organization.
 * Permissions are specified per module and sub-module with CRUD flags.
 *
 * Multiple roles can be assigned to a single user — permissions are aggregated (union).
 */
const rbacRoleSchema = new Schema(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Role name is required'],
      trim: true,
      maxlength: 100,
    },
    description: String,
    permissions: [
      {
        module: {
          type: String,
          required: true,
          enum: [
            'clinical', 'billing', 'lab', 'pharmacy', 'radiology',
            'inventory', 'hr', 'patients', 'appointments', 'reports',
            'settings', 'users', 'branches', 'rbac',
          ],
        },
        subModule: { type: String, default: null },
        read: { type: Boolean, default: false },
        write: { type: Boolean, default: false },
        update: { type: Boolean, default: false },
        delete: { type: Boolean, default: false }, // delete = archive for non-SA
      },
    ],
    isSystem: {
      type: Boolean,
      default: false,
    },
    isArchived: { type: Boolean, default: false },
    archivedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    archivedAt: Date,
  },
  { timestamps: true }
);

// Indexes
rbacRoleSchema.index({ organizationId: 1, isArchived: 1 });
rbacRoleSchema.index({ organizationId: 1, name: 1 }, { unique: true });

export const RbacRole = model('RbacRole', rbacRoleSchema);
