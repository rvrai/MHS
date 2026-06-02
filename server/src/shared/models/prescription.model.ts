import { Schema, model } from 'mongoose';
import { tenantPlugin } from './plugins/tenant.plugin';

/**
 * Prescription Schema — E-prescriptions with medication details.
 */
const prescriptionSchema = new Schema({
  patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: Schema.Types.ObjectId, ref: 'User' },
  clinicalNoteId: { type: Schema.Types.ObjectId, ref: 'ClinicalNote' },
  prescriptionDate: { type: Date, default: Date.now },
  medications: [{
    drugName: String,
    dosage: String,
    frequency: String,
    duration: String,
    route: { type: String, enum: ['oral', 'iv', 'im', 'sc', 'topical', 'inhalation', 'rectal', 'sublingual', null] },
    instructions: String,
    quantity: Number,
  }],
  notes: String,
  status: {
    type: String,
    enum: ['active', 'completed', 'cancelled'],
    default: 'active',
  },
  isChronic: { type: Boolean, default: false },
  refillCount: { type: Number, default: 0 },
  pharmacyStatus: {
    type: String,
    enum: ['pending', 'dispensed', 'partial'],
    default: 'pending',
  },
}, { timestamps: true });

prescriptionSchema.plugin(tenantPlugin);

prescriptionSchema.index({ organizationId: 1, patientId: 1, prescriptionDate: -1 });
prescriptionSchema.index({ organizationId: 1, doctorId: 1, prescriptionDate: -1 });
prescriptionSchema.index({ organizationId: 1, pharmacyStatus: 1 });

export const Prescription = model('Prescription', prescriptionSchema);