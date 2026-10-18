import { Schema, model } from 'mongoose';
import { tenantPlugin } from './plugins/tenant.plugin';

/**
 * Report Template Schema — Dynamic document/report templates.
 */
const reportTemplateSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 200 },
  templateType: {
    type: String,
    enum: ['report', 'labReport', 'billing', 'opd', 'appointmentLetter', 'prescription', 'receipt', 'letterhead', 'dischargeSummary', 'clinicalNote'],
    required: true,
  },
  isGlobal: { type: Boolean, default: false },
  content: { type: String, required: true },
  variables: [{ type: String }],
  isActive: { type: Boolean, default: true },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

reportTemplateSchema.plugin(tenantPlugin, { requiredOrgId: false });

reportTemplateSchema.index({ organizationId: 1, templateType: 1 });
reportTemplateSchema.index({ organizationId: 1, isActive: 1 });

export const ReportTemplate = model('ReportTemplate', reportTemplateSchema);