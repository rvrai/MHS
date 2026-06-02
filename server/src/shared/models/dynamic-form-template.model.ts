import { Schema, model } from 'mongoose';

/**
 * Dynamic Form Template — used by Form Builder.
 * Supports clinical observation and lab test forms with:
 * - Age/gender-based range sets
 * - Mathematical formulas referencing other fields
 * - Conditional notes (above/below/in range + always visible)
 * - Unit display with superscript/subscript
 */
const fieldSchema = new Schema({
  order: { type: Number, required: true },
  label: { type: String, required: true },
  fieldType: { type: String, enum: ['text', 'number', 'dropdown', 'checkbox', 'radio', 'date', 'formula'], required: true },
  required: { type: Boolean, default: false },
  dataType: { type: String, enum: ['string', 'number', 'boolean', 'date'], required: true },
  restrictions: { min: Number, max: Number, regex: String, maxLength: Number },
  rangeSets: [{
    gender: { type: String, enum: ['male', 'female', 'all'], default: 'all' },
    minAge: Number,
    maxAge: Number,
    normalMin: Number,
    normalMax: Number,
    criticalMin: Number,
    criticalMax: Number,
  }],
  unit: String,
  unitDisplay: String,
  formulaExpression: { type: String, default: null },
  dependsOnFields: [{ type: Schema.Types.ObjectId }],
  alwaysShowNote: { type: String, default: null },
  aboveRangeNote: { type: String, default: null },
  belowRangeNote: { type: String, default: null },
  inRangeNote: { type: String, default: null },
  options: [{ label: String, value: Schema.Types.Mixed }],
}, { _id: true });

const dynamicFormTemplateSchema = new Schema({
  organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', default: null },
  name: { type: String, required: true },
  type: { type: String, enum: ['clinical', 'lab'], required: true },
  category: { type: String, required: true },
  fields: [fieldSchema],
  headerType: { type: String, enum: ['lab_report', 'clinical_report'], required: true },
  isArchived: { type: Boolean, default: false },
  archivedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  archivedAt: Date,
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

dynamicFormTemplateSchema.index({ organizationId: 1, type: 1, isArchived: 1 });
dynamicFormTemplateSchema.index({ organizationId: 1, category: 1 });
dynamicFormTemplateSchema.index({ name: 'text', category: 'text' });

export const DynamicFormTemplate = model('DynamicFormTemplate', dynamicFormTemplateSchema);
