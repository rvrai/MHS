import { Schema, model } from 'mongoose';

/**
 * User Schema — the central identity for all panels.
 * Supports all user types: super_admin, owner, admin, staff, customer.
 *
 * PII fields are stored in three forms:
 * - Plaintext: firstName, lastName (searchable)
 * - Hashed: emailHash, phoneHash (SHA-256 + orgSalt — for exact-match lookup)
 * - Encrypted: emailEncrypted, phoneEncrypted (AES-256-GCM — for recovery/sending)
 */
const userSchema = new Schema(
  {
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
      default: null, // null for Super Admins
    },
    branchId: {
      type: Schema.Types.ObjectId,
      ref: 'Branch',
      default: null,
    },
    userType: {
      type: String,
      enum: {
        values: ['super_admin', 'owner', 'admin', 'staff', 'customer'],
        message: '{VALUE} is not a valid user type',
      },
      required: true,
    },

    // Plaintext — indexed for search
    firstName: { type: String, required: true, trim: true, maxlength: 100 },
    lastName: { type: String, required: true, trim: true, maxlength: 100 },

    // Hashed — SHA-256(orgSalt + value) for exact-match lookup
    emailHash: { type: String, index: true },
    phoneHash: { type: String, index: true },

    // Encrypted — AES-256-GCM for recovery
    emailEncrypted: { type: String, select: false },
    phoneEncrypted: { type: String, select: false },

    // Authentication
    authMethod: {
      type: String,
      enum: ['password', 'otp'],
      required: true,
    },
    passwordHash: {
      type: String,
      select: false,
      required: function (this: any) {
        return this.authMethod === 'password';
      },
    },

    // OTP (customer only)
    otpEnabled: { type: Boolean, default: false },

    // RBAC roles (staff/admin only)
    roles: [{ type: Schema.Types.ObjectId, ref: 'RbacRole' }],

    // Hierarchy — who reports to this user
    reparteeIds: [{ type: Schema.Types.ObjectId, ref: 'User' }],

    // Profile
    dateOfBirth: Date,
    gender: { type: String, enum: ['male', 'female', 'other'] },
    profileImage: String,

    // Impersonation support
    canBeImpersonated: { type: Boolean, default: true },
    impersonationHistory: [
      {
        impersonatedBy: { type: String, required: true },
        startedAt: Date,
        endedAt: Date,
        actions: Number,
      },
    ],

    // Status
    isActive: { type: Boolean, default: true },
    lastLoginAt: Date,
    lastLoginIp: String,
  },
  { timestamps: true }
);

// Indexes
userSchema.index({ organizationId: 1, userType: 1, isArchived: false });
userSchema.index({ organizationId: 1, emailHash: 1 });
userSchema.index({ organizationId: 1, phoneHash: 1 });
userSchema.index({ firstName: 'text', lastName: 'text' });
userSchema.index({ organizationId: 1, branchId: 1 });
userSchema.index({ roles: 1 });
userSchema.index({ reparteeIds: 1 });

export const User = model('User', userSchema);
