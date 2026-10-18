import crypto from 'crypto';
import { Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { config } from '../../config/env';

/**
 * Extended Express Request with authenticated user data.
 * Populated by auth middleware after JWT verification.
 */
export interface AuthRequest extends Request {
  user?: {
    userId: string;
    organizationId: string | null;
    branchId: string | null;
    userType: 'super_admin' | 'owner' | 'admin' | 'staff' | 'customer';
    isSuperAdmin: boolean;
    roles: string[];
    // Impersonation context
    impersonatedBy?: string;
    isImpersonating?: boolean;
    panel: string; // 'super-admin' | 'admin' | 'staff' | 'customer'
  };
}

/**
 * JWT Authentication Middleware.
 * Decodes and validates JWT from Authorization header.
 * Attaches user context to req.user for downstream middleware and controllers.
 *
 * Token format: Bearer <jwt_token>
 */
export function authMiddleware(panel: string) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        error: { code: 'AUTH_REQUIRED', message: 'Authentication required' },
      });
      return;
    }

    const token = authHeader.split(' ')[1];

    try {
      const decoded = jwt.verify(token, config.jwt.secret) as JwtPayload;

      // Validate token audience matches this panel
      if (decoded.aud !== panel && decoded.aud !== 'all') {
        res.status(403).json({
          success: false,
          error: { code: 'WRONG_PANEL', message: `Token not valid for ${panel} panel` },
        });
        return;
      }

      // Attach user context to request
      req.user = {
        userId: decoded.sub,
        organizationId: decoded.orgId || null,
        branchId: decoded.branchId || null,
        userType: decoded.userType || 'customer',
        isSuperAdmin: decoded.isSuperAdmin === true,
        roles: decoded.roles || [],
        impersonatedBy: decoded.impersonatedBy || undefined,
        isImpersonating: !!decoded.impersonatedBy,
        panel,
      };

      next();
    } catch (err: any) {
      if (err.name === 'TokenExpiredError') {
        res.status(401).json({
          success: false,
          error: { code: 'TOKEN_EXPIRED', message: 'Token has expired' },
        });
        return;
      }

      res.status(401).json({
        success: false,
        error: { code: 'INVALID_TOKEN', message: 'Invalid authentication token' },
      });
    }
  };
}

/**
 * Optional authentication middleware.
 * Attaches user context if token is present but does NOT reject unauthenticated requests.
 * Useful for public endpoints that have enhanced behavior for logged-in users.
 */
export function optionalAuthMiddleware(panel: string) {
  return (req: AuthRequest, _res: Response, next: NextFunction): void => {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      try {
        const decoded = jwt.verify(token, config.jwt.secret) as JwtPayload;
        req.user = {
          userId: decoded.sub,
          organizationId: decoded.orgId || null,
          branchId: decoded.branchId || null,
          userType: decoded.userType || 'customer',
          isSuperAdmin: decoded.isSuperAdmin === true,
          roles: decoded.roles || [],
          panel,
        };
      } catch {
        // Token invalid — continue without user context
      }
    }

    next();
  };
}

/**
 * Generates a JWT token for a user.
 */
export function generateToken(payload: {
  userId: string;
  organizationId: string | null;
  branchId?: string | null;
  userType: string;
  isSuperAdmin?: boolean;
  roles?: string[];
  panel: string;
  impersonatedBy?: string;
  expiresIn?: string;
}): string {
  return jwt.sign(
    {
      sub: payload.userId,
      orgId: payload.organizationId,
      branchId: payload.branchId || null,
      userType: payload.userType,
      isSuperAdmin: payload.isSuperAdmin || false,
      roles: payload.roles || [],
      aud: payload.panel,
      impersonatedBy: payload.impersonatedBy || undefined,
    },
    config.jwt.secret,
    { expiresIn: (payload.expiresIn || config.jwt.accessExpiry) as any, jwtid: crypto.randomUUID() }
  );
}
