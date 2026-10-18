import { Response } from 'express';
import bcrypt from 'bcryptjs';
import { AuthRequest } from '../../shared/middleware/auth';
import { generateToken } from '../../shared/middleware/auth';
import { superAdminLoginSchema, SuperAdminLoginInput } from '../../shared/validators/organization.schema';
import { logAuditEvent } from '../../shared/services/audit.service';
import { config } from '../../config/env';

/**
 * Super Admin Authentication Controller.
 *
 * Super Admin credentials are managed via Firebase Remote Config.
 * This provides a remotely configurable ID/Password combination that
 * can be changed without redeploying the application.
 *
 * For development: falls back to hardcoded credentials if Firebase is not configured.
 * For production: MUST have Firebase Remote Config configured.
 */
class SuperAdminAuthController {
  /**
   * Login — validates credentials against Firebase Remote Config.
   */
  async login(req: AuthRequest, res: Response): Promise<void> {
    try {
      // Validate input
      const input: SuperAdminLoginInput = superAdminLoginSchema.parse(req.body);

      // Fetch credentials from Firebase Remote Config (or fallback)
      const credentials = await this.getSuperAdminCredentials();

      // Validate userId
      if (input.userId !== credentials.userId) {
        res.status(401).json({
          success: false,
          error: { code: 'INVALID_CREDENTIALS', message: 'Invalid user ID or password' },
        });
        return;
      }

      // Validate password
      const isPasswordValid = await bcrypt.compare(input.password, credentials.passwordHash);
      if (!isPasswordValid) {
        res.status(401).json({
          success: false,
          error: { code: 'INVALID_CREDENTIALS', message: 'Invalid user ID or password' },
        });
        return;
      }

      // Generate JWT token
      const token = generateToken({
        userId: 'super-admin',
        organizationId: null,
        userType: 'super_admin',
        isSuperAdmin: true,
        panel: 'super-admin',
        expiresIn: config.jwt.accessExpiry,
      });

      // Audit log
      await logAuditEvent({
        action: 'login',
        collection: 'users',
        documentId: 'super-admin',
        organizationId: null,
        userId: 'super-admin',
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'] as string,
      });

      res.json({
        success: true,
        data: {
          token,
          user: {
            userId: 'super-admin',
            userType: 'super_admin',
            isSuperAdmin: true,
          },
        },
      });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid input',
            details: error.errors,
          },
        });
        return;
      }

      console.error('[SA Auth] Login error:', error);
      res.status(500).json({
        success: false,
        error: { code: 'INTERNAL_ERROR', message: 'Login failed' },
      });
    }
  }

  /**
   * Retrieves Super Admin credentials.
   * In production: from Firebase Remote Config.
   * In development: from environment variables or secure fallback.
   */
  private async getSuperAdminCredentials(): Promise<{ userId: string; passwordHash: string }> {
    // Try Firebase Remote Config first
    if (config.firebase.projectId && config.firebase.privateKey) {
      try {
        const { getRemoteConfig } = await import('firebase-admin/remote-config');
        // Firebase Remote Config fetch
        const template = await getRemoteConfig().getTemplate();
        const userIdParam = template.parameters?.['super_admin_user_id'];
        const passwordParam = template.parameters?.['super_admin_password_hash'];

        if ((userIdParam?.defaultValue as any)?.value && (passwordParam?.defaultValue as any)?.value) {
          return {
            userId: (userIdParam.defaultValue as any).value,
            passwordHash: (passwordParam.defaultValue as any).value,
          };
        }
      } catch (error) {
        console.warn('[SA Auth] Firebase Remote Config fetch failed, using fallback:', error);
      }
    }

    // Development fallback
    // WARNING: Firebase Remote Config is REQUIRED in production
    if (config.nodeEnv === 'production') {
      throw new Error('Super Admin authentication requires Firebase Remote Config in production environment');
    }
    return {
      userId: process.env.SA_USER_ID || 'admin',
      passwordHash: process.env.SA_PASSWORD_HASH || '$2a$12$N.NzbgO5qKWznQZZy5UwO.9IVy1UFucqze17O00EkT5shIOIkBf2i', // bcrypt hash of 'admin123'
    };
  }
}

export const superAdminAuthController = new SuperAdminAuthController();
