import bcrypt from 'bcryptjs';
import { Organization } from '../models/organization.model';
import { User } from '../models/user.model';
import { generateOrgSalt, encryptSaltWithMasterKey, hashField, encryptField, decryptSaltWithMasterKey, decryptField } from '../utils/encryption';
import { logAuditEvent } from './audit.service';
import { toPublicUrl } from './storage.service';
import type { CreateOrganizationInput, UpdateOrganizationInput, ChangeOrganizationStatusInput } from '../validators/organization.schema';

/** Normalize a logo/favicon value (plain URL string or `{ key, url }` object) to the stored shape. */
function normalizeBrandImage(value: any): { key: string | null; url: string | null } | null {
  if (!value) return null;
  if (typeof value === 'string') return { key: null, url: value };
  return { key: value.key ?? null, url: value.url ?? null };
}

/** Normalize a stored logo/favicon for output — resolves relative URLs to absolute. */
function normalizeBrandImageOut(value: any): { key: string | null; url: string | null } | null {
  if (!value) return null;
  if (typeof value === 'string') return { key: null, url: toPublicUrl(value) };
  return { key: value.key ?? null, url: toPublicUrl(value.url) };
}

class OrganizationService {
  async createOrganization(input: CreateOrganizationInput, createdBySuperAdminId: string): Promise<any> {
    const rawSalt = generateOrgSalt();
    const encryptedSalt = encryptSaltWithMasterKey(rawSalt);

    const ownerUser = await User.create({
      organizationId: null,
      userType: 'owner',
      firstName: input.ownerFirstName,
      lastName: input.ownerLastName,
      emailHash: hashField(rawSalt, input.ownerEmail),
      emailEncrypted: encryptField(rawSalt, input.ownerEmail),
      phoneHash: input.ownerPhone ? hashField(rawSalt, input.ownerPhone) : undefined,
      phoneEncrypted: input.ownerPhone ? encryptField(rawSalt, input.ownerPhone) : undefined,
      authMethod: 'password',
      passwordHash: input.ownerPassword ? bcrypt.hashSync(input.ownerPassword, 12) : bcrypt.hashSync('changeme123', 12),
      isActive: true,
    });

    const nextBillingAt = this.computeNextBillingDate(input.subscription.mode);

    const organization = await Organization.create({
      name: input.name,
      code: input.code,
      ownerUserId: ownerUser._id,
      encryptionSalt: encryptedSalt,
      status: 'lead',
      subscription: {
        mode: input.subscription.mode,
        rate: input.subscription.rate,
        startedAt: new Date(),
        nextBillingAt,
        billingPeriodStart: new Date(),
      },
      meta: { ownerEmail: input.ownerEmail },
      features: (input.features || ['clinical', 'billing', 'appointments']).map((key) => ({
        featureKey: key,
        enabled: true,
        assignedAt: new Date(),
      })),
      settings: input.settings || {
        primaryColor: '#3B82F6',
        timezone: 'Asia/Kolkata',
        currency: 'INR',
      },
    });

    await User.updateOne(
      { _id: ownerUser._id },
      { organizationId: organization._id }
    );

    await logAuditEvent({
      action: 'create',
      collection: 'organizations',
      documentId: organization._id.toString(),
      organizationId: organization._id.toString(),
      userId: createdBySuperAdminId,
      changes: {
        before: {},
        after: { name: input.name, code: input.code, subscriptionMode: input.subscription.mode },
      },
    });

    return {
      organization: organization.toObject(),
      ownerEmail: input.ownerEmail,
    };
  }

  async listOrganizations(filters: { status?: string; search?: string; page?: number; perPage?: number }): Promise<any> {
    const query: any = {};
    if (filters.status) query.status = filters.status;
    if (filters.search) {
      query.$or = [
        { name: { $regex: filters.search, $options: 'i' } },
        { code: { $regex: filters.search, $options: 'i' } },
      ];
    }
    const page = filters.page || 1;
    const perPage = filters.perPage || 20;
    const skip = (page - 1) * perPage;
    const [organizations, total] = await Promise.all([
      Organization.find(query)
        .populate('ownerUserId', 'firstName lastName emailHash')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(perPage)
        .lean(),
      Organization.countDocuments(query),
    ]);
    return { data: organizations, meta: { page, perPage, total, totalPages: Math.ceil(total / perPage) } };
  }

  async getOrganization(orgId: string): Promise<any> {
    const org = await Organization.findById(orgId)
      .select('+encryptionSalt')
      .populate('ownerUserId', 'firstName lastName emailHash')
      .lean();
    if (!org) throw Object.assign(new Error('Organization not found'), { statusCode: 404, code: 'ORG_NOT_FOUND' });

    // Decrypt and attach the owner's email for display in super admin panel
    try {
      const ownerUser = await User.findById((org.ownerUserId as any)?._id || org.ownerUserId)
        .select('+emailEncrypted +passwordHash')
        .lean();
      if (ownerUser?.emailEncrypted && (org as any).encryptionSalt) {
        const rawSalt = decryptSaltWithMasterKey((org as any).encryptionSalt);
        (org as any).ownerEmail = decryptField(rawSalt, ownerUser.emailEncrypted);
      } else {
        (org as any).ownerEmail = (org as any).meta?.ownerEmail || null;
      }
      if (ownerUser?.passwordHash) {
        (org as any).passwordHash = ownerUser.passwordHash;
      }
    } catch {
      // Fall back to meta.ownerEmail if decryption fails
      (org as any).ownerEmail = (org as any).meta?.ownerEmail || null;
    }

    // Resolve stored logo/favicon URLs to absolute for display
    const s = (org as any).settings;
    if (s) {
      if (s.logo) s.logo = normalizeBrandImageOut(s.logo);
      if (s.favicon) s.favicon = normalizeBrandImageOut(s.favicon);
    }

    return org;
  }

  async updateOrganization(orgId: string, input: UpdateOrganizationInput, updatedBy: string): Promise<any> {
    const org = await Organization.findById(orgId);
    if (!org) throw Object.assign(new Error('Organization not found'), { statusCode: 404, code: 'ORG_NOT_FOUND' });
    const before = { name: org.name, settings: org.settings };
    if (input.name) org.name = input.name;
    if (input.settings) {
      const merged: any = { ...(org.settings as any) };
      if ('logo' in input.settings) merged.logo = normalizeBrandImage(input.settings.logo);
      if ('favicon' in input.settings) merged.favicon = normalizeBrandImage(input.settings.favicon);
      if (input.settings.primaryColor) merged.primaryColor = input.settings.primaryColor;
      if (input.settings.secondaryColor) merged.secondaryColor = input.settings.secondaryColor;
      if (input.settings.accentColor) merged.accentColor = input.settings.accentColor;
      if (input.settings.successColor) merged.successColor = input.settings.successColor;
      if (input.settings.errorColor) merged.errorColor = input.settings.errorColor;
      if (input.settings.warningColor) merged.warningColor = input.settings.warningColor;
      if (input.settings.pendingColor) merged.pendingColor = input.settings.pendingColor;
      if (input.settings.backgroundColor) merged.backgroundColor = input.settings.backgroundColor;
      if (input.settings.textPrimaryColor) merged.textPrimaryColor = input.settings.textPrimaryColor;
      if (input.settings.textSecondaryColor) merged.textSecondaryColor = input.settings.textSecondaryColor;
      if (input.settings.timezone) merged.timezone = input.settings.timezone;
      if (input.settings.dateFormat) merged.dateFormat = input.settings.dateFormat;
      if (input.settings.currency) merged.currency = input.settings.currency;
      if (input.settings.language) merged.language = input.settings.language;
      org.settings = merged;
    }
    await org.save();
    await logAuditEvent({
      action: 'update', collection: 'organizations', documentId: orgId,
      organizationId: orgId, userId: updatedBy,
      changes: { before, after: { name: org.name, settings: org.settings } },
    });
    const result = org.toObject();
    if (result.settings) {
      result.settings.logo = normalizeBrandImageOut(result.settings.logo);
      result.settings.favicon = normalizeBrandImageOut(result.settings.favicon);
    }
    return result;
  }

  async changeStatus(orgId: string, input: ChangeOrganizationStatusInput, changedBy: string): Promise<any> {
    const org = await Organization.findById(orgId);
    if (!org) throw Object.assign(new Error('Organization not found'), { statusCode: 404, code: 'ORG_NOT_FOUND' });
    const previousStatus = org.status;
    org.status = input.status;
    if (previousStatus === 'lead' && input.status === 'onboarded') {
      org.subscription.startedAt = new Date();
      org.subscription.nextBillingAt = this.computeNextBillingDate(org.subscription.mode);
      org.subscription.billingPeriodStart = new Date();
    } else if (input.status === 'paused') {
      org.subscription.nextBillingAt = null as any;
    } else if (previousStatus === 'paused' && input.status === 'onboarded') {
      org.subscription.nextBillingAt = this.computeNextBillingDate(org.subscription.mode);
    }
    await org.save();
    await logAuditEvent({
      action: 'update', collection: 'organizations', documentId: orgId,
      organizationId: orgId, userId: changedBy,
      changes: { before: { status: previousStatus }, after: { status: input.status } },
      metadata: { reason: input.reason },
    });
    return org.toObject();
  }

  private computeNextBillingDate(mode: string, fromDate?: Date): Date {
    const base = fromDate || new Date();
    switch (mode) {
      case 'monthly': return new Date(base.setMonth(base.getMonth() + 1));
      case 'yearly': return new Date(base.setFullYear(base.getFullYear() + 1));
      case 'lifetime': return new Date('2099-12-31');
      case 'per_user': return new Date(base.setMonth(base.getMonth() + 1));
      default: return new Date(base.setMonth(base.getMonth() + 1));
    }
  }
}

export const organizationService = new OrganizationService();