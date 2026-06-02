import { Schema, model } from 'mongoose';
import { tenantPlugin } from './plugins/tenant.plugin';

/**
 * Notification Schema — System and user alerts.
 */
const notificationSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: {
    type: String,
    enum: ['appointment', 'result', 'billing', 'admission', 'system', 'emergency'],
    default: 'system',
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium',
  },
  isRead: { type: Boolean, default: false },
  readAt: { type: Date, default: null },
  actionUrl: String,
  metadata: { type: Schema.Types.Mixed, default: {} },
}, { timestamps: true });

notificationSchema.plugin(tenantPlugin);

notificationSchema.index({ organizationId: 1, userId: 1, isRead: 1 });
notificationSchema.index({ organizationId: 1, userId: 1, createdAt: -1 });
notificationSchema.index({ organizationId: 1, type: 1 });

export const Notification = model('Notification', notificationSchema);