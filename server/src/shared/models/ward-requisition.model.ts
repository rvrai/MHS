import { Schema, model } from 'mongoose';
import { tenantPlugin } from './plugins/tenant.plugin';

/**
 * Ward Requisition Model
 * Manages inventory requests from hospital wards to the main store.
 * Supports approval workflow, dispatch, and rejection.
 *
 * Collection: ward_requisitions
 * Tenant: organizationId (required), branchId
 *
 * Inspired by DanpheEMR WardSupply module (WARDRequisitionModel).
 */
const wardRequisitionSchema = new Schema({
  organizationId: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
  branchId: { type: Schema.Types.ObjectId, ref: 'Branch', default: null },
  wardName: { type: String, required: true },
  departmentId: { type: Schema.Types.ObjectId, ref: 'Department', default: null },
  items: [{
    inventoryItemId: { type: Schema.Types.ObjectId, ref: 'InventoryItem', required: true },
    itemName: { type: String, required: true },
    requestedQuantity: { type: Number, required: true, min: 1 },
    dispatchedQuantity: { type: Number, default: null },
    unit: { type: String, default: null },
  }],
  priority: {
    type: String,
    enum: ['low', 'normal', 'high', 'emergency'],
    default: 'normal',
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'dispatched', 'cancelled'],
    default: 'pending',
  },
  requestedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  approvedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  approvedAt: { type: Date, default: null },
  rejectedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  rejectedAt: { type: Date, default: null },
  rejectionReason: { type: String, default: null },
  dispatchedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  dispatchedAt: { type: Date, default: null },
  notes: { type: String, default: null },
}, { timestamps: true });

wardRequisitionSchema.index({ organizationId: 1, wardName: 1 });
wardRequisitionSchema.index({ organizationId: 1, status: 1 });
wardRequisitionSchema.index({ organizationId: 1, priority: 1 });

export const WardRequisition = model('WardRequisition', wardRequisitionSchema);
