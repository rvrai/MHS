/**
 * Unit tests for Impersonation Service.
 * Validates token generation, security constraints, and audit logging.
 */
import { impersonationService } from '../../shared/services/impersonation.service';
import { User } from '../../shared/models/user.model';

// Mock mongoose User model
jest.mock('../../shared/models/user.model', () => ({
  User: {
    findById: jest.fn(),
    updateOne: jest.fn(),
  },
}));

// Mock audit service
jest.mock('../../shared/services/audit.service', () => ({
  logAuditEvent: jest.fn().mockResolvedValue(undefined),
}));

describe('Impersonation Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('impersonateUser()', () => {
    it('should generate a JWT token for a valid target user', async () => {
      const mockUser = {
        _id: 'target-user-123',
        firstName: 'Priya',
        lastName: 'Sharma',
        userType: 'owner',
        organizationId: { toString: () => 'org-456' },
        branchId: null,
        roles: [{ toString: () => 'role-1' }],
        canBeImpersonated: true,
        toObject: () => ({}),
        lean: () => mockUser,
      };

      (User.findById as jest.Mock).mockReturnValue({
        lean: () => Promise.resolve(mockUser),
      });
      (User.updateOne as jest.Mock).mockResolvedValue({});

      const result = await impersonationService.impersonateUser(
        'target-user-123',
        'super-admin-789',
        'admin',
        '127.0.0.1'
      );

      expect(result.token).toBeDefined();
      expect(typeof result.token).toBe('string');
      expect(result.targetUser.userId).toBe('target-user-123');
      expect(result.targetUser.userType).toBe('owner');
    });

    it('should throw 404 when target user does not exist', async () => {
      (User.findById as jest.Mock).mockReturnValue({
        lean: () => Promise.resolve(null),
      });

      await expect(
        impersonationService.impersonateUser('nonexistent', 'sa-789', 'admin')
      ).rejects.toMatchObject({
        statusCode: 404,
        code: 'USER_NOT_FOUND',
      });
    });

    it('should throw 403 when targeting another Super Admin', async () => {
      const mockSA = {
        _id: 'sa-999',
        userType: 'super_admin',
        canBeImpersonated: true,
      };

      (User.findById as jest.Mock).mockReturnValue({
        lean: () => Promise.resolve(mockSA),
      });

      await expect(
        impersonationService.impersonateUser('sa-999', 'sa-789', 'admin')
      ).rejects.toMatchObject({
        statusCode: 403,
        code: 'IMPERSONATION_DENIED',
      });
    });

    it('should throw 403 when user has disabled impersonation', async () => {
      const mockUser = {
        _id: 'user-123',
        userType: 'staff',
        canBeImpersonated: false,
      };

      (User.findById as jest.Mock).mockReturnValue({
        lean: () => Promise.resolve(mockUser),
      });

      await expect(
        impersonationService.impersonateUser('user-123', 'sa-789', 'staff')
      ).rejects.toMatchObject({
        statusCode: 403,
        code: 'IMPERSONATION_DISABLED',
      });
    });

    it('should record impersonation in user history', async () => {
      const mockUser = {
        _id: 'target-user-123',
        userType: 'staff',
        organizationId: { toString: () => 'org-456' },
        branchId: null,
        roles: [],
        canBeImpersonated: true,
        lean: () => mockUser,
      };

      (User.findById as jest.Mock).mockReturnValue({
        lean: () => Promise.resolve(mockUser),
      });
      (User.updateOne as jest.Mock).mockResolvedValue({});

      await impersonationService.impersonateUser('target-user-123', 'sa-789', 'staff');

      expect(User.updateOne).toHaveBeenCalledWith(
        { _id: 'target-user-123' },
        expect.objectContaining({
          $push: expect.objectContaining({
            impersonationHistory: expect.objectContaining({
              impersonatedBy: 'sa-789',
              startedAt: expect.any(Date),
            }),
          }),
        })
      );
    });
  });
});
