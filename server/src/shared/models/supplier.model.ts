import { Schema, model } from 'mongoose';
import { tenantPlugin } from './plugins/tenant.plugin';

/**
 * Supplier Schema — Vendor management.
 */
const supplierSchema = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 200 },
  code: { type: String, required: true, trim: true, uppercase: true },
  contactPerson: String,
  phone: String,
  email: String,
  address: {
    street: String,
    city: String,
    state: String,
    postalCode: String,
    country: { type: String, default: 'IN' },
  },
  gstNumber: String,
  paymentTerms: String,
  isActive: { type: Boolean, default: true },
  suppliedCategories: [{ type: String }],
}, { timestamps: true });

supplierSchema.plugin(tenantPlugin);

supplierSchema.index({ organizationId: 1, code: 1 }, { unique: true });
supplierSchema.index({ organizationId: 1, isActive: 1 });
supplierSchema.index({ organizationId: 1, name: 'text' });

export const Supplier = model('Supplier', supplierSchema);