import { Schema, model } from 'mongoose';
import { tenantPlugin } from './plugins/tenant.plugin';

/**
 * Drug Schema — Pharmacy catalog.
 */
const drugSchema = new Schema({
  genericName: { type: String, required: true, trim: true },
  brandName: { type: String, trim: true },
  category: {
    type: String,
    enum: ['antibiotic', 'analgesic', 'antipyretic', 'antiInflammatory', 'antihistamine',
      'antacid', 'antiemetic', 'antifungal', 'antiviral', 'antihypertensive', 'antidiabetic',
      'cardiac', 'respiratory', 'cns', 'hormone', 'vitamin', 'vaccine', 'surgical', 'other'],
  },
  dosageForm: {
    type: String,
    enum: ['tablet', 'capsule', 'syrup', 'injection', 'ointment', 'cream', 'drops', 'inhaler', 'spray', 'suppository', 'other'],
  },
  strength: String,
  manufacturer: String,
  unitPrice: { type: Number, required: true, min: 0 },
  sellingPrice: { type: Number, required: true, min: 0 },
  minStockLevel: { type: Number, default: 10 },
  currentStock: { type: Number, default: 0 },
  expiryDate: Date,
  batchNumber: String,
  isControlledSubstance: { type: Boolean, default: false },
  requiresPrescription: { type: Boolean, default: true },
}, { timestamps: true });

drugSchema.plugin(tenantPlugin);

drugSchema.index({ organizationId: 1, genericName: 'text', brandName: 'text' });
drugSchema.index({ organizationId: 1, category: 1 });
drugSchema.index({ organizationId: 1, expiryDate: 1 });

export const Drug = model('Drug', drugSchema);