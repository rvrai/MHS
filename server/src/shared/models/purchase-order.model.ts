import { Schema, model } from 'mongoose';
import { tenantPlugin } from './plugins/tenant.plugin';

/**
 * Purchase Order Schema — Procurement from suppliers.
 */
const purchaseOrderSchema = new Schema({
  supplierId: { type: Schema.Types.ObjectId, ref: 'Supplier', required: true },
  orderNumber: { type: String, required: true, trim: true },
  orderDate: { type: Date, default: Date.now },
  expectedDeliveryDate: Date,
  items: [{
    inventoryItemId: { type: Schema.Types.ObjectId, ref: 'InventoryItem' },
    itemName: String,
    quantity: Number,
    unitPrice: Number,
    totalPrice: Number,
  }],
  status: {
    type: String,
    enum: ['draft', 'ordered', 'shipped', 'received', 'cancelled'],
    default: 'draft',
  },
  totalAmount: { type: Number, default: 0 },
  notes: String,
  receivedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  receivedAt: { type: Date, default: null },
}, { timestamps: true });

purchaseOrderSchema.plugin(tenantPlugin);

purchaseOrderSchema.index({ organizationId: 1, orderNumber: 1 }, { unique: true });
purchaseOrderSchema.index({ organizationId: 1, supplierId: 1, orderDate: -1 });
purchaseOrderSchema.index({ organizationId: 1, status: 1 });

export const PurchaseOrder = model('PurchaseOrder', purchaseOrderSchema);