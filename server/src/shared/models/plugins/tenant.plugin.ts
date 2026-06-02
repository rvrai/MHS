import { Schema, Document, Query } from 'mongoose';

/**
 * Interface for documents that use the tenant plugin.
 * Every tenant-scoped collection implements this interface.
 */
export interface ITenantDocument extends Document {
  organizationId: Schema.Types.ObjectId | null;
  branchId: Schema.Types.ObjectId | null;
  isArchived: boolean;
  archivedBy: Schema.Types.ObjectId | null;
  archivedAt: Date | null;
}

/**
 * Mongoose Plugin: Tenant Isolation + Archive Support.
 *
 * Adds common fields to every tenant-scoped collection:
 * - organizationId: Which hospital org owns this document
 * - branchId: Which branch within the org (null = org-level)
 * - isArchived: Soft-delete flag
 * - archivedBy: Who archived this document
 * - archivedAt: When was this document archived
 *
 * Auto-scopes all find queries to exclude archived records unless
 * explicitly requested via query options: .setOptions({ includeArchived: true }).
 */
export function tenantPlugin(schema: Schema, options?: { requiredOrgId?: boolean }): void {
  // === Add Common Fields ===
  schema.add({
    organizationId: {
      type: Schema.Types.ObjectId,
      ref: 'Organization',
      required: options?.requiredOrgId !== false,
      index: true,
    },
    branchId: {
      type: Schema.Types.ObjectId,
      ref: 'Branch',
      default: null,
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
    archivedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    archivedAt: {
      type: Date,
      default: null,
    },
  });

  // === Auto-exclude archived records from find queries ===
  // Super Admin can include archived records by passing query option:
  // Model.find().setOptions({ includeArchived: true })
  schema.pre(/^find/, function (this: Query<any, any>) {
    const options = this.getOptions() as any;
    if (!options?.includeArchived) {
      this.where({ isArchived: false });
    }
  });

  // === Auto-exclude archived records from count queries ===
  schema.pre('countDocuments', function (this: Query<any, any>) {
    const options = this.getOptions() as any;
    if (!options?.includeArchived) {
      this.where({ isArchived: false });
    }
  });

  // === Compound Indexes for Query Performance ===
  // Most common query: find non-archived records for an organization
  schema.index({ organizationId: 1, isArchived: 1 });
  // Branch-scoped queries
  schema.index({ organizationId: 1, branchId: 1 });
}
