import { Schema, model } from 'mongoose';

/**
 * Audit Log Model
 * Immutable record of every security-critical action in the system.
 * Documents are never updated or deleted — append-only.
 * TTL index auto-deletes logs after 2 years.
 */
const auditLogSchema = new Schema({
  action: {
    type: String,
    enum: ['create', 'read', 'update', 'delete', 'archive', 'impersonate', 'login', 'logout', 'export'],
    required: true,
  },
  collection: { type: String, required: true },
  documentId: { type: String, required: true },
  organizationId: { type: String, default: null },
  userId: { type: String, required: true },
  impersonatedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  changes: {
    before: Schema.Types.Mixed,
    after: Schema.Types.Mixed,
  },
  metadata: Schema.Types.Mixed,
  ipAddress: String,
  userAgent: String,
  timestamp: { type: Date, default: Date.now },
});

// TTL: Auto-delete after 2 years
auditLogSchema.index({ timestamp: 1 }, { expireAfterSeconds: 63072000 });
auditLogSchema.index({ organizationId: 1, timestamp: -1 });
auditLogSchema.index({ userId: 1, timestamp: -1 });
auditLogSchema.index({ action: 1, collection: 1 });

export const AuditLog = model('AuditLog', auditLogSchema);
