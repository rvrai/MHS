import { Schema, model } from 'mongoose';
import { tenantPlugin } from './plugins/tenant.plugin';

/**
 * Clinical Note Schema — SOAP notes, vitals, diagnoses.
 */
const clinicalNoteSchema = new Schema({
  patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: Schema.Types.ObjectId, ref: 'User' },
  appointmentId: { type: Schema.Types.ObjectId, ref: 'Appointment' },
  visitDate: { type: Date, default: Date.now },
  chiefComplaint: String,
  subjective: String,
  objective: String,
  assessment: String,
  plan: String,
  vitals: {
    temperature: Number,
    pulse: Number,
    respiratoryRate: Number,
    bloodPressureSystolic: Number,
    bloodPressureDiastolic: Number,
    spo2: Number,
    height: Number,
    weight: Number,
    bmi: Number,
  },
  diagnosis: [{
    code: String,
    name: String,
    type: { type: String, enum: ['primary', 'secondary', 'provisional'] },
  }],
  isSigned: { type: Boolean, default: false },
  signedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  signedAt: { type: Date, default: null },
}, { timestamps: true });

clinicalNoteSchema.plugin(tenantPlugin);

clinicalNoteSchema.index({ organizationId: 1, patientId: 1, visitDate: -1 });
clinicalNoteSchema.index({ organizationId: 1, doctorId: 1, visitDate: -1 });
clinicalNoteSchema.index({ organizationId: 1, isSigned: 1 });

export const ClinicalNote = model('ClinicalNote', clinicalNoteSchema);