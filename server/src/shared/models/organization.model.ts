import { Schema, model } from 'mongoose';
import { tenantPlugin } from './plugins/tenant.plugin';

/**
 * Organization Schema
 * Represents a hospital organization (tenant) in the multi-tenant system.
 * Each organization has a unique encryption salt, subscription config, and feature flags.
 */
const organizationSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Organization name is required'],
      trim: true,
      maxlength: 200,
    },
    code: {
      type: String,
      required: [true, 'Organization code is required'],
      unique: true,
      uppercase: true,
      trim: true,
      minlength: 2,
      maxlength: 20,
      match: [/^[A-Z0-9_]+$/, 'Code must contain only uppercase letters, numbers, and underscores'],
    },
    ownerUserId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // Encryption salt — encrypted with MASTER_ENCRYPTION_KEY before storage
    // Never returned in API responses (select: false)
    encryptionSalt: {
      type: String,
      required: true,
      select: false,
    },

    // Organization lifecycle status
    status: {
      type: String,
      enum: {
        values: ['lead', 'onboarded', 'paused', 'archived'],
        message: '{VALUE} is not a valid organization status',
      },
      default: 'lead',
    },

    // Subscription configuration
    subscription: {
      mode: {
        type: String,
        enum: ['monthly', 'yearly', 'lifetime', 'per_user'],
        required: true,
      },
      rate: {
        type: Number,
        required: true,
        min: 0,
      },
      startedAt: Date,
      nextBillingAt: Date,
      billingPeriodStart: Date,
      billingHistory: [
        {
          invoiceId: { type: Schema.Types.ObjectId, ref: 'SubscriptionBilling' },
          amount: Number,
          status: String,
          generatedAt: Date,
          paidAt: Date,
        },
      ],
    },

    // Feature flags
    features: [
      {
        featureKey: { type: String },
        enabled: { type: Boolean, default: false },
        settings: { type: Schema.Types.Mixed, default: {} },
        assignedBy: { type: Schema.Types.ObjectId, ref: 'User' },
        assignedAt: { type: Date, default: Date.now },
      },
    ],

    // Selected report templates
    templates: {
      letterhead: { type: Schema.Types.ObjectId, ref: 'ReportTemplate', default: null },
      prescription: { type: Schema.Types.ObjectId, ref: 'ReportTemplate', default: null },
      labReport: { type: Schema.Types.ObjectId, ref: 'ReportTemplate', default: null },
      receipt: { type: Schema.Types.ObjectId, ref: 'ReportTemplate', default: null },
      appointmentLetter: { type: Schema.Types.ObjectId, ref: 'ReportTemplate', default: null },
    },

    // Organization-level settings (white-label)
    settings: {
      logo: { type: String, default: null },
      favicon: { type: String, default: null },
      primaryColor: { type: String, default: '#3B82F6' },
      secondaryColor: { type: String, default: '#8B5CF6' },
      timezone: { type: String, default: 'UTC' },
      dateFormat: { type: String, default: 'DD/MM/YYYY' },
      currency: { type: String, default: 'INR' },
      language: { type: String, default: 'en' },
    },

    // Metadata — arbitrary key/value store for extended org properties
    meta: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

// Tenant plugin — organizationId is null for orgs themselves (they ARE the org)
organizationSchema.plugin(tenantPlugin, { requiredOrgId: false });

// Indexes
organizationSchema.index({ code: 1 }, { unique: true });
organizationSchema.index({ status: 1 });
organizationSchema.index({ 'subscription.mode': 1, status: 1 });
organizationSchema.index({ name: 'text', code: 'text' });

export const Organization = model('Organization', organizationSchema);
