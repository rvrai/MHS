import { Schema, model } from 'mongoose';
import { tenantPlugin } from './plugins/tenant.plugin';

/**
 * Room Schema — Hospital infrastructure: wards, rooms, beds.
 */
const roomSchema = new Schema({
  roomNumber: { type: String, required: true, trim: true },
  roomType: {
    type: String,
    enum: ['general', 'private', 'semiPrivate', 'icu', 'nicu', 'picu', 'operationTheatre', 'er', 'isolation', 'recovery'],
    default: 'general',
  },
  wardName: String,
  floorNumber: Number,
  bedCount: { type: Number, default: 1 },
  occupiedBeds: { type: Number, default: 0 },
  dailyRate: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  amenities: [{ type: String }],
}, { timestamps: true });

roomSchema.plugin(tenantPlugin);

roomSchema.index({ organizationId: 1, branchId: 1, roomNumber: 1 }, { unique: true });
roomSchema.index({ organizationId: 1, roomType: 1 });
roomSchema.index({ organizationId: 1, isActive: 1 });

export const Room = model('Room', roomSchema);