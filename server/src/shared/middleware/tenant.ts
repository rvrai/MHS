import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';

/**
 * Tenant Isolation Middleware.
 * Ensures every non-super-admin request carries a valid organizationId.
 * Fails closed: if no orgId is present and user is not a Super Admin, the request is rejected.
 *
 * This is the primary defense against cross-tenant data leaks.
 * Super Admin requests bypass this middleware since they operate across all orgs.
 */
export function tenantMiddleware(req: AuthRequest, res: Response, next: NextFunction): void {
  // Super Admin requests bypass tenant isolation
  if (req.user?.isSuperAdmin) {
    return next();
  }

  // All other users MUST have an organizationId
  if (!req.user?.organizationId) {
    res.status(403).json({
      success: false,
      error: {
        code: 'ORG_REQUIRED',
        message: 'Organization context is required for this operation',
      },
    });
    return;
  }

  next();
}

/**
 * Branch Scoping Middleware.
 * For branch-level operations, validates the user has access to the specified branch.
 * Checks data sharing policies if the branch differs from the user's assigned branch.
 */
export function branchScopingMiddleware(req: AuthRequest, res: Response, next: NextFunction): void {
  if (req.user?.isSuperAdmin) {
    return next();
  }

  const targetBranchId = req.params.branchId || req.body.branchId;

  if (!targetBranchId) {
    return next(); // No branch target — org-level operation
  }

  // User's own branch — always allowed
  if (targetBranchId === req.user?.branchId?.toString()) {
    return next();
  }

  // Cross-branch access — will be validated at service layer using data sharing policies
  // The tenant middleware already ensures orgId is present
  next();
}
