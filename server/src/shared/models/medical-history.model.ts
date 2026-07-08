import { Schema, model } from 'mongoose';

const antecedentSchema = new Schema({
  category: {
    type: String,
    enum: ['medical', 'surgical_general', 'surgical_orthopedic', 'rheumatological', 'other'],
    required: true,
  },
  description: { type: String, required: true },
  alertLevel: { type: String, enum: ['critical', 'high', 'medium', 'low'], default: 'medium' },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

const treatmentSchema = new Schema({
  category: {
    type: String,
    enum: ['classical', 'allergy', 'intolerance', 'special'],
    required: true,
  },
  description: { type: String, required: true },
  alertLevel: { type: String, enum: ['critical', 'high', 'medium', 'low'], default: 'medium' },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

const medicalHistorySchema = new Schema({
  organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', index: true },
  patientId: { type: Schema.Types.ObjectId, ref: 'Patient', required: true, unique: true, index: true },
  antecedents: [antecedentSchema],
  treatments: [treatmentSchema],
  isArchived: { type: Boolean, default: false },
}, { timestamps: true });

export const MedicalHistory = model('MedicalHistory', medicalHistorySchema);
