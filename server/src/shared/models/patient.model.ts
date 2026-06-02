import { Schema, model } from 'mongoose';
import { tenantPlugin } from './plugins/tenant.plugin';

/**
 * Patient Schema — Medical Record / Registration module.
 * Links to a User record via userId and stores demographic + insurance data.
 */
const patientSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  medicalRecordNumber: {
    type: String,
    required: true,
    trim: true,
    maxlength: 20,
  },
  firstName: { type: String, required: true, trim: true, maxlength: 100 },
  lastName: { type: String, required: true, trim: true, maxlength: 100 },
  dateOfBirth: Date,
  gender: { type: String, enum: ['male', 'female', 'other'] },
  bloodGroup: {
    type: String,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', null],
    default: null,
  },
  maritalStatus: {
    type: String,
    enum: ['single', 'married', 'divorced', 'widowed', null],
    default: null,
  },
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
  },
  emergencyContact: {
    name: String,
    relationship: String,
    phone: String,
  },
  insuranceInfo: {
    provider: String,
    policyNumber: String,
    validUntil: Date,
  },
  isAlive: { type: Boolean, default: true },
  deceasedAt: { type: Date, default: null },
  registeredAt: { type: Date, default: Date.now },
  registeredBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
}, { timestamps: true });

patientSchema.plugin(tenantPlugin);

// Unique per-org MRN
patientSchema.index({ organizationId: 1, medicalRecordNumber: 1 }, { unique: true });
// Text search on name
patientSchema.index({ organizationId: 1, firstName: 'text', lastName: 'text' });
// Branch-scoped lookups covered by plugin

export const Patient = model('Patient', patientSchema);