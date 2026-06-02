import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';
import { RbacRole } from '../models/rbac-role.model';

/**
 * RBAC (Role-Based Access Control) Middleware.
 * Validates that the authenticated user has the required permission for the requested action.
 *
 * Permission check is performed against all roles assigned to the user (aggregated union).
 * If ANY role grants the required permission, access is allowed.
 *
 * Super Admin bypasses all RBAC checks.
 */
export function requirePermission(
  module: string,
  subModule: string | null,
  action: 'read' | 'write' | 'update' | 'delete'
) {
  return async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    // Super Admin has unrestricted access
    if (req.user?.isSuperAdmin) {
      return next();
    }

    // Verify user has roles
    if (!req.user?.roles || req.user.roles.length === 0) {
      res.status(403).json({
        success: false,
        error: {
          code: 'RBAC_DENIED',
          message: `No roles assigned. Permission denied for ${action} on ${module}${subModule ? `/${subModule}` : ''}.`,
        },
      });
      return;
    }

    try {
      // Fetch user's roles and check aggregated permissions
      const roles = await RbacRole.find({
        _id: { $in: req.user.roles },
        organizationId: req.user.organizationId,
        isArchived: false,
      }).lean();

      // Check if ANY role grants this permission
      const hasPermission = roles.some((role) =>
        role.permissions.some(
          (perm) =>
            perm.module === module &&
            (perm.subModule === subModule || !perm.subModule) &&
            perm[action] === true
        )
      );

      if (!hasPermission) {
        res.status(403).json({
          success: false,
          error: {
            code: 'RBAC_DENIED',
            message: `Permission denied: ${action} on ${module}${subModule ? `/${subModule}` : ''}`,
          },
        });
        return;
      }

      next();
    } catch (error) {
      console.error('[RBAC] Error checking permissions:', error);
      res.status(500).json({
        success: false,
        error: { code: 'RBAC_ERROR', message: 'Error checking permissions' },
      });
    }
  };
}
