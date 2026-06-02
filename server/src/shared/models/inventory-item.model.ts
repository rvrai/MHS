import { Schema, model } from 'mongoose';
import { tenantPlugin } from './plugins/tenant.plugin';

/**
 * Inventory Item Schema — Stock management.
 */
const inventoryItemSchema = new Schema({
  itemName: { type: String, required: true, trim: true },
  itemCode: { type: String, required: true, trim: true, uppercase: true },
  category: {
    type: String,
    enum: ['medical', 'surgical', 'linen', 'stationary', 'housekeeping',
      'equipment', 'electronics', 'furniture', 'pharmaceutical', 'other'],
    default: 'medical',
  },
  unit: { type: String, default: 'piece' },
  quantityOnHand: { type: Number, default: 0 },
  minStockLevel: { type: Number, default: 10 },
  reorderPoint: { type: Number, default: 20 },
  unitCost: { type: Number, default: 0 },
  sellingPrice: { type: Number, default: 0 },
  supplierId: { type: Schema.Types.ObjectId, ref: 'Supplier', default: null },
  location: String,
  expiryDate: Date,
  batchNumber: String,
  lastRestockedAt: Date,
}, { timestamps: true });

inventoryItemSchema.plugin(tenantPlugin);

inventoryItemSchema.index({ organizationId: 1, itemCode: 1 }, { unique: true });
inventoryItemSchema.index({ organizationId: 1, category: 1 });
inventoryItemSchema.index({ organizationId: 1, supplierId: 1 });
inventoryItemSchema.index({ organizationId: 1, quantityOnHand: 1 });

export const InventoryItem = model('InventoryItem', inventoryItemSchema);