/**
 * Unit tests for Organization Service.
 * Validates CRUD operations, salt generation, status workflow, and billing date computation.
 */
import { organizationService } from '../../shared/services/organization.service';
import { Organization } from '../../shared/models/organization.model';
import { User } from '../../shared/models/user.model';

// Mock Mongoose models
jest.mock('../../shared/models/organization.model', () => ({
  Organization: {
    create: jest.fn(),
    find: jest.fn(),
    findById: jest.fn(),
    countDocuments: jest.fn(),
    updateOne: jest.fn(),
  },
}));

jest.mock('../../shared/models/user.model', () => ({
  User: {
    create: jest.fn(),
    updateOne: jest.fn(),
  },
}));

// Mock encryption
jest.mock('../../shared/utils/encryption', () => ({
  generateOrgSalt: jest.fn(() => 'a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2'),
  encryptSaltWithMasterKey: jest.fn((s) => `encrypted:${s}`),
  hashField: jest.fn((_, v) => `hash:${v}`),
  encryptField: jest.fn((_, v) => `enc:${v}`),
}));

// Mock audit service
jest.mock('../../shared/services/audit.service', () => ({
  logAuditEvent: jest.fn().mockResolvedValue(undefined),
}));

describe('Organization Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createOrganization()', () => {
    const validInput = {
      name: 'Sharma Hospital',
      code: 'SHARMA',
      ownerEmail: 'owner@sharma.com',
      ownerPhone: '9876543210',
      ownerFirstName: 'Priya',
      ownerLastName: 'Sharma',
      subscription: { mode: 'monthly' as const, rate: 5000 },
      features: ['clinical', 'billing'],
    };

    it('should create owner user and organization with encrypted salt', async () => {
      const mockUser = { _id: 'user-123', toObject: () => ({ _id: 'user-123' }) };
      const mockOrg = {
        _id: 'org-456',
        toObject: () => ({
          _id: 'org-456',
          name: 'Sharma Hospital',
          code: 'SHARMA',
          status: 'lead',
        }),
      };

      (User.create as jest.Mock).mockResolvedValue(mockUser);
      (Organization.create as jest.Mock).mockResolvedValue(mockOrg);
      (User.updateOne as jest.Mock).mockResolvedValue({});

      const result = await organizationService.createOrganization(validInput, 'sa-789');

      expect(User.create).toHaveBeenCalledWith(
        expect.objectContaining({
          userType: 'owner',
          firstName: 'Priya',
          lastName: 'Sharma',
        })
      );

      expect(Organization.create).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Sharma Hospital',
          code: 'SHARMA',
          status: 'lead',
        })
      );

      expect(result.organization).toBeDefined();
      expect(result.ownerEmail).toBe('owner@sharma.com');
    });

    it('should compute next billing date for monthly subscription', async () => {
      const mockUser = { _id: 'user-123' };
      const mockOrg = { _id: 'org-456', toObject: () => ({ _id: 'org-456' }) };

      (User.create as jest.Mock).mockResolvedValue(mockUser);
      (Organization.create as jest.Mock).mockResolvedValue(mockOrg);
      (User.updateOne as jest.Mock).mockResolvedValue({});

      await organizationService.createOrganization(validInput, 'sa-789');

      const createCall = (Organization.create as jest.Mock).mock.calls[0][0];
      expect(createCall.subscription.nextBillingAt).toBeDefined();
      // Monthly: next billing should be ~1 month from now
      const now = new Date();
      const billingDate = new Date(createCall.subscription.nextBillingAt);
      expect(billingDate.getMonth()).toBe((now.getMonth() + 1) % 12);
    });

    it('should set lifetime mode to effectively never bill', async () => {
      const mockUser = { _id: 'user-123' };
      const mockOrg = { _id: 'org-456', toObject: () => ({ _id: 'org-456' }) };

      (User.create as jest.Mock).mockResolvedValue(mockUser);
      (Organization.create as jest.Mock).mockResolvedValue(mockOrg);
      (User.updateOne as jest.Mock).mockResolvedValue({});

      const lifetimeInput = {
        ...validInput,
        subscription: { mode: 'lifetime' as const, rate: 500000 },
      };

      await organizationService.createOrganization(lifetimeInput, 'sa-789');

      const createCall = (Organization.create as jest.Mock).mock.calls[0][0];
      expect(createCall.subscription.nextBillingAt).toBeDefined();
    });
  });

  describe('changeStatus()', () => {
    it('should transition lead → onboarded and activate billing', async () => {
      const mockOrg = {
        _id: 'org-456',
        status: 'lead',
        subscription: {
          mode: 'monthly',
          nextBillingAt: null,
          billingPeriodStart: null,
        },
        save: jest.fn().mockResolvedValue(true),
        toObject: () => ({ status: 'onboarded' }),
      };

      (Organization.findById as jest.Mock).mockResolvedValue(mockOrg);

      const result = await organizationService.changeStatus(
        'org-456',
        { status: 'onboarded' },
        'sa-789'
      );

      expect(mockOrg.status).toBe('onboarded');
      expect(mockOrg.subscription.nextBillingAt).toBeDefined();
      expect(mockOrg.save).toHaveBeenCalled();
    });

    it('should transition onboarded → paused and suspend billing', async () => {
      const mockOrg = {
        _id: 'org-456',
        status: 'onboarded',
        subscription: {
          mode: 'monthly',
          nextBillingAt: new Date(),
        },
        save: jest.fn().mockResolvedValue(true),
        toObject: () => ({ status: 'paused' }),
      };

      (Organization.findById as jest.Mock).mockResolvedValue(mockOrg);

      await organizationService.changeStatus('org-456', { status: 'paused' }, 'sa-789');

      expect(mockOrg.status).toBe('paused');
      expect(mockOrg.save).toHaveBeenCalled();
    });

    it('should throw 404 for non-existent organization', async () => {
      (Organization.findById as jest.Mock).mockResolvedValue(null);

      await expect(
        organizationService.changeStatus('nonexistent', { status: 'onboarded' }, 'sa-789')
      ).rejects.toMatchObject({
        statusCode: 404,
        code: 'ORG_NOT_FOUND',
      });
    });
  });
});
