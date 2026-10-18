import { z } from 'zod';

/**
 * Zod validation schemas for Organization API endpoints.
 * Tech Lead Condition #2: All POST/PUT/PATCH routes must use Zod validation.
 */

/** Branding image — an S3 object `{ key, url }` or a plain URL string (backward compatible) */
const brandImageSchema = z.union([
  z.string().nullable(),
  z.object({
    key: z.string().nullable().optional(),
    url: z.string().nullable().optional(),
  }).nullable(),
]).optional();

/** Hex color (used for the editable per-org palette) */
const hexColor = z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Must be a valid hex color').optional();

/** Organization creation payload */
export const createOrganizationSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(200, 'Name must be under 200 characters'),
  code: z.string().min(2).max(20).regex(/^[A-Z0-9_]+$/, 'Code must contain only uppercase letters, numbers, and underscores'),
  ownerEmail: z.string().email('Invalid owner email address'),
  ownerPhone: z.string().min(10, 'Phone must be at least 10 digits').max(15).optional(),
  ownerFirstName: z.string().min(1, 'Owner first name is required').max(100),
  ownerLastName: z.string().min(1, 'Owner last name is required').max(100),
  ownerPassword: z.string().min(6, 'Password must be at least 6 characters').max(128).optional(),
  subscription: z.object({
    mode: z.enum(['monthly', 'yearly', 'lifetime', 'per_user']),
    rate: z.number().min(0, 'Rate must be non-negative'),
  }),
  features: z.array(z.string()).optional(),
  settings: z.object({
    logo: brandImageSchema,
    favicon: brandImageSchema,
    primaryColor: z.string().optional(),
    secondaryColor: z.string().optional(),
    accentColor: z.string().optional(),
    successColor: z.string().optional(),
    errorColor: z.string().optional(),
    warningColor: z.string().optional(),
    pendingColor: z.string().optional(),
    backgroundColor: z.string().optional(),
    textPrimaryColor: z.string().optional(),
    textSecondaryColor: z.string().optional(),
    timezone: z.string().optional(),
    dateFormat: z.string().optional(),
    currency: z.string().optional(),
    language: z.string().optional(),
  }).optional(),
});

export type CreateOrganizationInput = z.infer<typeof createOrganizationSchema>;

/** Organization update payload */
export const updateOrganizationSchema = z.object({
  name: z.string().min(2).max(200).optional(),
  settings: z.object({
    logo: brandImageSchema,
    favicon: brandImageSchema,
    primaryColor: hexColor,
    secondaryColor: hexColor,
    accentColor: hexColor,
    successColor: hexColor,
    errorColor: hexColor,
    warningColor: hexColor,
    pendingColor: hexColor,
    backgroundColor: hexColor,
    textPrimaryColor: hexColor,
    textSecondaryColor: hexColor,
    timezone: z.string().optional(),
    dateFormat: z.enum(['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD']).optional(),
    currency: z.string().length(3).optional(),
    language: z.string().min(2).max(5).optional(),
  }).optional(),
});

export type UpdateOrganizationInput = z.infer<typeof updateOrganizationSchema>;

/** Organization status change payload */
export const changeOrganizationStatusSchema = z.object({
  status: z.enum(['lead', 'onboarded', 'paused', 'archived']),
  reason: z.string().max(500).optional(),
});

export type ChangeOrganizationStatusInput = z.infer<typeof changeOrganizationStatusSchema>;

/** Super Admin login payload */
export const superAdminLoginSchema = z.object({
  userId: z.string().min(1, 'User ID is required').max(100),
  password: z.string().min(1, 'Password is required').max(128),
});

export type SuperAdminLoginInput = z.infer<typeof superAdminLoginSchema>;
