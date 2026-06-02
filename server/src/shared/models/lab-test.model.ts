import { Schema, model } from 'mongoose';
import { tenantPlugin } from './plugins/tenant.plugin';

/**
 * Lab Test Schema — Orders, tracking, results.
 */
const labTestSchema = new Schema({
  patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: Schema.Types.ObjectId, ref: 'User' },
  testDate: { type: Date, default: Date.now },
  testName: { type: String, required: true, trim: true },
  category: {
    type: String,
    enum: ['hematology', 'biochemistry', 'microbiology', 'immunology', 'urinalysis',
      'histopathology', 'cytology', 'genetics', 'serology', 'endocrinology', 'other'],
  },
  subCategory: String,
  specimenType: { type: String, enum: ['blood', 'urine', 'stool', 'sputum', 'swab', 'tissue', 'fluid', 'other'] },
  urgency: { type: String, enum: ['routine', 'urgent', 'stat'], default: 'routine' },
  status: {
    type: String,
    enum: ['ordered', 'collected', 'inProgress', 'completed', 'cancelled'],
    default: 'ordered',
  },
  results: { type: Schema.Types.Mixed, default: null },
  resultNotes: String,
  referenceRange: String,
  isAbnormal: { type: Boolean, default: false },
  reportedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  reportedAt: { type: Date, default: null },
  templateId: { type: Schema.Types.ObjectId, ref: 'ReportTemplate', default: null },
}, { timestamps: true });

labTestSchema.plugin(tenantPlugin);

labTestSchema.index({ organizationId: 1, patientId: 1, testDate: -1 });
labTestSchema.index({ organizationId: 1, status: 1 });
labTestSchema.index({ organizationId: 1, category: 1 });
labTestSchema.index({ organizationId: 1, urgency: 1, status: 1 });

export const LabTest = model('LabTest', labTestSchema);