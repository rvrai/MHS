import { Schema, model } from 'mongoose';
import { tenantPlugin } from './plugins/tenant.plugin';

/**
 * Radiology Order Schema — Imaging orders and reports.
 */
const radiologyOrderSchema = new Schema({
  patientId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: Schema.Types.ObjectId, ref: 'User' },
  orderDate: { type: Date, default: Date.now },
  imagingType: {
    type: String,
    enum: ['xRay', 'ctScan', 'mri', 'ultrasound', 'mammography', 'dexa', 'petScan', 'angiography', 'fluoroscopy', 'other'],
    required: true,
  },
  bodyPart: String,
  clinicalHistory: String,
  status: {
    type: String,
    enum: ['ordered', 'scheduled', 'inProgress', 'completed', 'cancelled'],
    default: 'ordered',
  },
  findings: String,
  impression: String,
  reportUrl: String,
  reportedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  reportedAt: { type: Date, default: null },
  technicianNotes: String,
}, { timestamps: true });

radiologyOrderSchema.plugin(tenantPlugin);

radiologyOrderSchema.index({ organizationId: 1, patientId: 1, orderDate: -1 });
radiologyOrderSchema.index({ organizationId: 1, status: 1 });
radiologyOrderSchema.index({ organizationId: 1, imagingType: 1 });

export const RadiologyOrder = model('RadiologyOrder', radiologyOrderSchema);