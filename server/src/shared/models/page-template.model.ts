import { Schema, model } from 'mongoose';
import { tenantPlugin } from './plugins/tenant.plugin';

/**
 * PageTemplate — drag-and-drop website page templates (WordPress/Shopify-style).
 * Stores an ordered list of blocks; each block is `{ id, type, props }`.
 */
const pageTemplateSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 200 },
    blocks: { type: Schema.Types.Mixed, default: [] },
    seoTitle: { type: String, default: '' },
    seoDescription: { type: String, default: '' },
    slug: { type: String, default: '' },
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

pageTemplateSchema.plugin(tenantPlugin, { requiredOrgId: false });
pageTemplateSchema.index({ organizationId: 1, isArchived: 1 });

export const PageTemplate = model('PageTemplate', pageTemplateSchema);
