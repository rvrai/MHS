import { Schema, model } from 'mongoose';
import { tenantPlugin } from './plugins/tenant.plugin';

/**
 * Birth Report Model
 * Records birth events linked to patient (mother) and doctor.
 * Part of clinical documentation module.
 *
 * Collection: birth_reports
 * Tenant: organizationId (required), branchId
 */
const birthReportSchema = new Schema({
  organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
  branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true },
  patientId: { type: Schema.Types.ObjectId, ref: 'Patient', required: true },
  doctorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  babyGender: { type: String, enum: ['male', 'female', 'other'], required: true },
  dateOfBirth: { type: Date, required: true },
  timeOfBirth: { type: String, default: null },
  birthWeight: { type: Number, default: null }, // grams
  description: { type: String, select: false },    // Encrypted clinical notes
  complications: { type: String, select: false },  // Encrypted
}, { timestamps: true });

birthReportSchema.index({ organizationId: 1, patientId: 1 });
birthReportSchema.index({ organizationId: 1, doctorId: 1 });
birthReportSchema.index({ organizationId: 1, dateOfBirth: -1 });

export const BirthReport = model('BirthReport', birthReportSchema);
