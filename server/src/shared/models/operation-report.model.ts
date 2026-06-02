import { Schema, model } from 'mongoose';
import { tenantPlugin } from './plugins/tenant.plugin';

/**
 * Operation Report Model
 * Records surgical operations linked to patient and surgeons.
 * Supports multiple assisting doctors and status workflow.
 *
 * Collection: operation_reports
 * Tenant: organizationId (required), branchId
 */
const operationReportSchema = new Schema({
  organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
  branchId: { type: Schema.Types.ObjectId, ref: 'Branch', required: true },
  patientId: { type: Schema.Types.ObjectId, ref: 'Patient', required: true },
  primarySurgeonId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  assistingDoctors: [{ type: Schema.Types.ObjectId, ref: 'User' }],
  operationDate: { type: Date, required: true },
  operationType: { type: String, required: true },
  status: {
    type: String,
    enum: ['scheduled', 'in_progress', 'completed', 'cancelled'],
    default: 'scheduled',
  },
  preOpNotes: { type: String, select: false },
  intraOpNotes: { type: String, select: false },
  postOpNotes: { type: String, select: false },
  complications: { type: String, select: false },
  anesthesiaType: { type: String, default: null },
}, { timestamps: true });

operationReportSchema.index({ organizationId: 1, patientId: 1 });
operationReportSchema.index({ organizationId: 1, primarySurgeonId: 1 });
operationReportSchema.index({ organizationId: 1, status: 1 });
operationReportSchema.index({ organizationId: 1, operationDate: -1 });

export const OperationReport = model('OperationReport', operationReportSchema);
