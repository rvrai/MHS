import { Schema, model } from 'mongoose';

const observationFieldSchema = new Schema({
  fieldId: { type: String, required: true },
  label: { type: String, required: true },
  value: { type: Schema.Types.Mixed },
  calculatedValue: { type: Schema.Types.Mixed },
  unit: String,
  outOfRange: { type: Boolean, default: false },
  rangeStatus: { type: String, enum: ['in_range', 'below_range', 'above_range', 'critical_low', 'critical_high'], default: 'in_range' },
}, { _id: false });

const observationSchema = new Schema({
  organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', index: true },
  branchId: { type: Schema.Types.ObjectId, ref: 'Branch', default: null },
  formId: { type: Schema.Types.ObjectId, ref: 'DynamicFormTemplate', required: true },
  patientId: { type: Schema.Types.ObjectId, ref: 'Patient', required: true, index: true },
  patientAge: Number,
  patientGender: { type: String, enum: ['male', 'female', 'other'] },
  visitId: { type: Schema.Types.ObjectId, ref: 'Visit' },
  values: { type: Schema.Types.Mixed, default: {} },
  formValues: [observationFieldSchema],
  notes: String,
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  isArchived: { type: Boolean, default: false },
  archivedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  archivedAt: Date,
}, { timestamps: true });

observationSchema.index({ organizationId: 1, patientId: 1, isArchived: 1 });
observationSchema.index({ organizationId: 1, formId: 1, createdAt: -1 });
observationSchema.index({ patientId: 1, createdAt: -1 });

export const Observation = model('Observation', observationSchema);
