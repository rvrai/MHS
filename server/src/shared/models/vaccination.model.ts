import { Schema, model } from 'mongoose';

/**
 * Vaccination Model
 * Dual-purpose model:
 * - type='vaccine_master': Vaccine catalog entries
 * - type='patient_record': Patient vaccination records
 *
 * Collection: vaccinations
 * Tenant: organizationId (required), branchId
 *
 * Inspired by DanpheEMR Vaccination module.
 */
const vaccinationSchema = new Schema({
  organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
  branchId: { type: Schema.Types.ObjectId, ref: 'Branch', default: null },
  type: {
    type: String,
    enum: ['vaccine_master', 'patient_record'],
    required: true,
  },

  // === Vaccine Master Fields ===
  vaccineName: { type: String, required: true },
  vaccineCode: { type: String, required: true },
  manufacturer: { type: String, default: null },
  doseCount: { type: Number, default: null },
  recommendedAges: { type: String, default: null },
  sideEffects: { type: String, default: null },
  storageRequirements: { type: String, default: null },
  isActive: { type: Boolean, default: true },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },

  // === Patient Record Fields ===
  patientId: { type: Schema.Types.ObjectId, ref: 'Patient', default: null },
  vaccineId: { type: Schema.Types.ObjectId, ref: 'Vaccination', default: null },
  doseNumber: { type: Number, default: null },
  administeredDate: { type: Date, default: null },
  administeredBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  batchNumber: { type: String, default: null },
  expiryDate: { type: Date, default: null },
  site: { type: String, default: null },
  notes: { type: String, default: null },
}, { timestamps: true });

vaccinationSchema.index({ organizationId: 1, type: 1 });
vaccinationSchema.index({ organizationId: 1, vaccineCode: 1 }, { unique: true, sparse: true });
vaccinationSchema.index({ organizationId: 1, patientId: 1, type: 1 });
vaccinationSchema.index({ vaccineName: 'text', vaccineCode: 'text' });

export const Vaccination = model('Vaccination', vaccinationSchema);
