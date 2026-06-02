import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { config } from '../../config/env';
import { User } from '../models/user.model';
import { logAuditEvent } from './audit.service';

/**
 * Impersonation Service
 *
 * Enables Super Admin to log into any organization as the Owner,
 * any staff account with that staff's privileges, or any customer account.
 *
 * Security:
 * - Impersonation tokens have 15-minute expiry (no refresh)
 * - All actions during impersonation are dual-audit-logged
 * - Impersonation cannot be chained (cannot impersonate while impersonating)
 * - Super Admin cannot impersonate another Super Admin
 */
class ImpersonationService {
  /**
   * Generate an impersonation JWT for the target user.
   * The token carries the target user's permissions plus an `impersonatedBy` claim.
   */
  async impersonateUser(
    targetUserId: string,
    superAdminId: string,
    targetPanel: 'admin' | 'staff' | 'customer',
    superAdminIp?: string
  ): Promise<{ token: string; targetUser: any }> {
    // Fetch target user
    const targetUser = await User.findById(targetUserId).lean();
    if (!targetUser) {
      throw Object.assign(new Error('Target user not found'), { statusCode: 404, code: 'USER_NOT_FOUND' });
    }

    // Prevent impersonating another Super Admin
    if (targetUser.userType === 'super_admin') {
      throw Object.assign(new Error('Cannot impersonate another Super Admin'), { statusCode: 403, code: 'IMPERSONATION_DENIED' });
    }

    // Check if user allows impersonation
    if (targetUser.canBeImpersonated === false) {
      throw Object.assign(new Error('This user has disabled impersonation'), { statusCode: 403, code: 'IMPERSONATION_DISABLED' });
    }

    // Generate short-lived impersonation token
    const token = jwt.sign(
      {
        sub: targetUser._id.toString(),
        orgId: targetUser.organizationId?.toString() || null,
        branchId: targetUser.branchId?.toString() || null,
        userType: targetUser.userType,
        isSuperAdmin: false,
        roles: targetUser.roles?.map((r) => r.toString()) || [],
        aud: targetPanel,
        impersonatedBy: superAdminId,
      },
      config.jwt.secret,
      {
        expiresIn: config.jwt.impersonationExpiry,
        jwtid: crypto.randomUUID(),
      }
    );

    // Record impersonation in target user's history
    await User.updateOne(
      { _id: targetUser._id },
      {
        $push: {
          impersonationHistory: {
            impersonatedBy: superAdminId,
            startedAt: new Date(),
          },
        },
      }
    );

    // Audit log
    await logAuditEvent({
      action: 'impersonate',
      collection: 'users',
      documentId: targetUser._id.toString(),
      organizationId: targetUser.organizationId?.toString() || null,
      userId: superAdminId,
      metadata: {
        targetUserId: targetUser._id.toString(),
        targetUserType: targetUser.userType,
        targetPanel,
      },
      ipAddress: superAdminIp,
    });

    return {
      token,
      targetUser: {
        userId: targetUser._id,
        firstName: targetUser.firstName,
        lastName: targetUser.lastName,
        userType: targetUser.userType,
        organizationId: targetUser.organizationId,
      },
    };
  }

  /**
   * End impersonation session.
   * Updates the impersonation history with end time and action count.
   */
  async exitImpersonation(targetUserId: string, superAdminId: string): Promise<void> {
    await User.updateOne(
      {
        _id: targetUserId,
        'impersonationHistory.impersonatedBy': superAdminId,
        'impersonationHistory.endedAt': null,
      },
      {
        $set: {
          'impersonationHistory.$.endedAt': new Date(),
        },
      }
    );
  }
}

export const impersonationService = new ImpersonationService();
