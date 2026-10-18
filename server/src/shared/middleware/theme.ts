import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';
import { Organization } from '../models/organization.model';
import { toPublicUrl } from '../services/storage.service';

/**
 * Standard org theme palette — brand + semantic colors.
 * These are the only colors the panels should use (injected as CSS variables).
 */
export const THEME_DEFAULTS = {
  primaryColor: '#3B82F6',
  secondaryColor: '#8B5CF6',
  accentColor: '#06B6D4',
  successColor: '#10B981',
  errorColor: '#EF4444',
  warningColor: '#F59E0B',
  pendingColor: '#6B7280',
  backgroundColor: '#0A0E17',
  textPrimaryColor: '#F1F5F9',
  textSecondaryColor: '#94A3B8',
};

export function buildTheme(org: any): Record<string, any> {
  const s = org?.settings || {};
  const logoVal = s.logo;
  const faviconVal = s.favicon;
  return {
    name: org?.name || 'MHS',
    code: org?.code || null,
    logo: toPublicUrl(typeof logoVal === 'string' ? logoVal : logoVal?.url),
    favicon: toPublicUrl(typeof faviconVal === 'string' ? faviconVal : faviconVal?.url),
    primaryColor: s.primaryColor || THEME_DEFAULTS.primaryColor,
    secondaryColor: s.secondaryColor || THEME_DEFAULTS.secondaryColor,
    accentColor: s.accentColor || THEME_DEFAULTS.accentColor,
    successColor: s.successColor || THEME_DEFAULTS.successColor,
    errorColor: s.errorColor || THEME_DEFAULTS.errorColor,
    warningColor: s.warningColor || THEME_DEFAULTS.warningColor,
    pendingColor: s.pendingColor || THEME_DEFAULTS.pendingColor,
    backgroundColor: s.backgroundColor || THEME_DEFAULTS.backgroundColor,
    textPrimaryColor: s.textPrimaryColor || THEME_DEFAULTS.textPrimaryColor,
    textSecondaryColor: s.textSecondaryColor || THEME_DEFAULTS.textSecondaryColor,
  };
}

/**
 * Theme Middleware — Injects organization branding into API responses.
 * Reads the organization's settings (logo, favicon, full color palette)
 * and attaches them to req for downstream use. Client panels request
 * theme via GET /api/theme and inject the palette as CSS variables.
 */
export async function themeMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (req.user?.organizationId) {
      const org = await Organization.findById(req.user.organizationId)
        .select('settings name code').lean();
      if (org) (req as any).theme = buildTheme(org);
    }
  } catch { /* theme is optional — never block request */ }
  next();
}

/**
 * GET /api/theme — Returns branding variables for the current org.
 */
export function themeRoute(req: AuthRequest, res: Response) {
  const theme = (req as any).theme || buildTheme({ name: 'MHS' });
  res.json({ success: true, data: theme });
}
