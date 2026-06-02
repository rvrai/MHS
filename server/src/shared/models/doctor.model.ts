import { Schema, model } from 'mongoose';
import { tenantPlugin } from './plugins/tenant.plugin';

/**
 * Doctor Schema — Physician records linked to a User.
 */
const doctorSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User' },
  employeeCode: { type: String, trim: true },
  departmentId: { type: Schema.Types.ObjectId, ref: 'Department' },
  specializations: [{ type: String }],
  qualifications: [{
    degree: String,
    institution: String,
    year: Number,
  }],
  consultationFee: { type: Number, default: 0 },
  maxPatientsPerDay: { type: Number, default: 30 },
  availableDays: { type: [Number], default: [1, 2, 3, 4, 5] }, // 0=Sun, 6=Sat
  availableFrom: String, // e.g. "09:00"
  availableTo: String,   // e.g. "17:00"
  isAvailable: { type: Boolean, default: true },
  licenseNumber: String,
}, { timestamps: true });

doctorSchema.plugin(tenantPlugin);

doctorSchema.index({ organizationId: 1, userId: 1 }, { unique: true });
doctorSchema.index({ organizationId: 1, departmentId: 1 });
doctorSchema.index({ organizationId: 1, isAvailable: 1 });

export const Doctor = model('Doctor', doctorSchema);