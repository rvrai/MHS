import { Schema, model } from 'mongoose';
import { tenantPlugin } from './plugins/tenant.plugin';

/**
 * Facility Model
 * Hospital facilities available at branches:
 * Diagnostics, Pharmacy, Cafeteria, Parking, Ambulance, Blood Bank, Physiotherapy, etc.
 *
 * Collection: facilities
 * Tenant: organizationId (required), branchId
 */
const facilitySchema = new Schema({
  organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
  branchId: { type: Schema.Types.ObjectId, ref: 'Branch', default: null },
  name: { type: String, required: true },
  category: {
    type: String,
    enum: ['diagnostics', 'pharmacy', 'cafeteria', 'parking', 'ambulance', 'blood_bank', 'physiotherapy', 'other'],
    required: true,
  },
  description: { type: String, default: null },
  location: { type: String, default: null },
  timings: { type: String, default: null },
  contactNumber: { type: String, default: null }, // Encrypted
  isActive: { type: Boolean, default: true },
  isArchived: { type: Boolean, default: false },
  archivedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  archivedAt: { type: Date, default: null },
}, { timestamps: true });

facilitySchema.index({ organizationId: 1, branchId: 1, category: 1 });
facilitySchema.index({ organizationId: 1, isActive: 1 });
facilitySchema.index({ name: 'text' });

export const Facility = model('Facility', facilitySchema);
