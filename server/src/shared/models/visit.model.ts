import { Schema, model } from 'mongoose';

const vitalsSchema = new Schema({
  bp: String,
  pulse: Number,
  temperature: Number,
  spo2: Number,
  respRate: Number,
  weight: Number,
  height: Number,
  bmi: Number,
}, { _id: false });

const visitSchema = new Schema({
  organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', index: true },
  branchId: { type: Schema.Types.ObjectId, ref: 'Branch', default: null },
  patientId: { type: Schema.Types.ObjectId, ref: 'Patient', required: true, index: true },
  visitType: { type: String, enum: ['OPD', 'IPD', 'Emergency', 'Follow-up'], required: true },
  department: String,
  doctorName: String,
  doctorId: { type: Schema.Types.ObjectId, ref: 'User' },
  chiefComplaint: String,
  hdm: String,
  diagnosis: String,
  vitals: vitalsSchema,
  status: { type: String, enum: ['scheduled', 'checked_in', 'in_progress', 'completed', 'cancelled'], default: 'in_progress' },
  date: { type: Date, default: Date.now },
  isArchived: { type: Boolean, default: false },
  archivedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  archivedAt: Date,
}, { timestamps: true });

visitSchema.index({ organizationId: 1, patientId: 1, isArchived: 1 });
visitSchema.index({ organizationId: 1, date: -1 });

export const Visit = model('Visit', visitSchema);
