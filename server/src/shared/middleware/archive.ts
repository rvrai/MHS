import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';

/**
 * Archive-Only Delete Middleware.
 * Implements the core data policy: No one except Super Admin can physically delete records.
 * For all other roles, DELETE requests are transformed into PATCH requests that set
 * isArchived = true, effectively performing a soft-delete.
 *
 * Super Admin DELETE requests pass through unchanged for hard deletes.
 */
export function archiveMiddleware(req: AuthRequest, _res: Response, next: NextFunction): void {
  // Super Admin can perform hard deletes
  if (req.user?.isSuperAdmin) {
    return next();
  }

  // Transform DELETE to archive for non-super-admin users
  if (req.method === 'DELETE') {
    // Store original intent for audit logging
    (req as any).originalMethod = 'DELETE';

    // Transform to PATCH with archive payload
    req.method = 'PATCH';
    req.body = {
      ...req.body,
      isArchived: true,
      archivedBy: req.user?.userId,
      archivedAt: new Date(),
    };
  }

  next();
}

/**
 * Archived Data Access Middleware.
 * By default, archived records are filtered out from all queries.
 * Only Super Admin can toggle inclusion of archived records via query parameter.
 *
 * Usage: GET /api/patients?includeArchived=true (Super Admin only)
 */
export function archivedAccessMiddleware(req: AuthRequest, res: Response, next: NextFunction): void {
  const includeArchived = req.query.includeArchived === 'true';

  if (includeArchived && !req.user?.isSuperAdmin) {
    res.status(403).json({
      success: false,
      error: {
        code: 'ARCHIVED_ACCESS_DENIED',
        message: 'Only Super Admin can view archived records',
      },
    });
    return;
  }

  // Attach flag for Mongoose plugin to include/exclude archived records
  (req as any).queryOptions = {
    ...(req as any).queryOptions,
    includeArchived,
  };

  next();
}
