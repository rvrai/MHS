import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';
import { Organization } from '../models/organization.model';

/**
 * Theme Middleware — Injects organization branding into API responses.
 *
 * Reads the organization's settings (logo, favicon, primary/secondary colors)
 * and attaches them to req for downstream use. Client panels can request
 * theme via GET /api/theme or read injected CSS variables.
 */
export async function themeMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    if (req.user?.organizationId) {
      const org = await Organization.findById(req.user.organizationId)
        .select('settings name code').lean();
      if (org) {
        (req as any).theme = {
          name: (org as any).name,
          code: (org as any).code,
          logo: (org as any).settings?.logo || null,
          favicon: (org as any).settings?.favicon || null,
          primaryColor: (org as any).settings?.primaryColor || '#3B82F6',
          secondaryColor: (org as any).settings?.secondaryColor || '#8B5CF6',
        };
      }
    }
  } catch { /* theme is optional — never block request */ }
  next();
}

/**
 * GET /api/theme — Returns branding variables for the current org.
 */
export function themeRoute(req: AuthRequest, res: Response) {
  const theme = (req as any).theme || {
    name: 'MHS',
    logo: null,
    favicon: null,
    primaryColor: '#3B82F6',
    secondaryColor: '#8B5CF6',
  };
  res.json({ success: true, data: theme });
}
