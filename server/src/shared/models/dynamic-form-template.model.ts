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
  key: { type: String }, // short unique identifier for formulas/dependencies (e.g. 'hgb', 'rbc')
  label: { type: String, required: true },
  fieldType: { type: String, enum: ['text', 'number', 'dropdown', 'checkbox', 'radio', 'date', 'textarea', 'formula'], required: true },
  required: { type: Boolean, default: false },
  dataType: { type: String, enum: ['string', 'number', 'boolean', 'date'], required: true },
  restrictions: { min: Number, max: Number, regex: String, maxLength: Number, decimals: Number },
  rangeSets: [{
    gender: { type: String, enum: ['male', 'female', 'all'], default: 'all' },
    minAge: Number,
    maxAge: Number,
    ageUnit: { type: String, enum: ['days', 'months', 'years'], default: 'years' },
    normalMin: Number,
    normalMax: Number,
    criticalMin: Number,
    criticalMax: Number,
  }],
  unit: String,
  unitDisplay: String,
  formulaExpression: { type: String, default: null },
  dependsOnFields: [{ type: Schema.Types.ObjectId }],
  // Conditional visibility — field is only shown/required when this rule matches
  showWhen: {
    fieldKey: { type: String },
    operator: { type: String, enum: ['equals', 'not_equals', 'greater_than', 'less_than', 'not_empty', 'empty'] },
    value: Schema.Types.Mixed,
  },
  alwaysShowNote: { type: String, default: null },
  aboveRangeNote: { type: String, default: null },
  belowRangeNote: { type: String, default: null },
  inRangeNote: { type: String, default: null },
  criticalHighNote: { type: String, default: null },
  criticalLowNote: { type: String, default: null },
  referenceNotes: [{
    status: { type: String, enum: ['normal', 'high', 'low', 'critical_high', 'critical_low', 'always'] },
    text: String,
    severity: { type: String, enum: ['info', 'warning', 'critical'], default: 'info' },
  }],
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
