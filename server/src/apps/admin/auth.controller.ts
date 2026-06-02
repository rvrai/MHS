import { Response } from 'express';
import bcrypt from 'bcryptjs';
import { AuthRequest, generateToken } from '../../shared/middleware/auth';
import { User } from '../../shared/models/user.model';
import { logAuditEvent } from '../../shared/services/audit.service';
import { config } from '../../config/env';
import { z } from 'zod';

/** Admin login validation schema */
const adminLoginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
});

/**
 * Admin Panel Authentication Controller.
 * Handles Owner and Admin login with email/password.
 * Supports impersonation exit (return to Super Admin panel).
 */
class AdminAuthController {
  /**
   * Login — validates email + password, returns JWT with org and branch context.
   */
  async login(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { email, password } = adminLoginSchema.parse(req.body);

      // Dev mode: match by email stored directly in emailHash field (seed data format)
      const user = await User.findOne({
        emailHash: email,
        userType: { $in: ['owner', 'admin'] },
        isActive: true,
        isArchived: false,
      }).select('+passwordHash');

      if (!user) {
        res.status(401).json({
          success: false,
          error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' },
        });
        return;
      }

      // Validate password
      const isValid = await bcrypt.compare(password, user.passwordHash || '');
      if (!isValid) {
        res.status(401).json({
          success: false,
          error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password' },
        });
        return;
      }

      // Generate JWT
      const token = generateToken({
        userId: user._id.toString(),
        organizationId: user.organizationId?.toString() || null,
        branchId: user.branchId?.toString() || null,
        userType: user.userType,
        isSuperAdmin: false,
        roles: user.roles?.map(r => r.toString()) || [],
        panel: 'admin',
        expiresIn: config.jwt.accessExpiry,
      });

      // Update last login
      await User.updateOne(
        { _id: user._id },
        { lastLoginAt: new Date(), lastLoginIp: req.ip }
      );

      // Audit log
      await logAuditEvent({
        action: 'login',
        collection: 'users',
        documentId: user._id.toString(),
        organizationId: user.organizationId?.toString() || null,
        userId: user._id.toString(),
        ipAddress: req.ip,
      });

      res.json({
        success: true,
        data: {
          token,
          user: {
            userId: user._id,
            firstName: user.firstName,
            lastName: user.lastName,
            userType: user.userType,
            organizationId: user.organizationId,
            branchId: user.branchId,
          },
        },
      });
    } catch (error: any) {
      if (error.name === 'ZodError') {
        res.status(400).json({
          success: false,
          error: { code: 'VALIDATION_ERROR', message: 'Invalid input', details: error.errors },
        });
        return;
      }
      console.error('[Admin Auth] Login error:', error);
      res.status(500).json({
        success: false,
        error: { code: 'INTERNAL_ERROR', message: 'Login failed' },
      });
    }
  }

  /** Exit impersonation — returns user to Super Admin panel */
  async exitImpersonation(req: AuthRequest, res: Response): Promise<void> {
    if (!req.user?.isImpersonating) {
      res.status(400).json({
        success: false,
        error: { code: 'NOT_IMPERSONATING', message: 'You are not in an impersonation session' },
      });
      return;
    }

    res.json({
      success: true,
      data: {
        message: 'Impersonation ended',
        redirectTo: `http://localhost:${config.ports.superAdmin}`,
      },
    });
  }
}

export const adminAuthController = new AdminAuthController();
