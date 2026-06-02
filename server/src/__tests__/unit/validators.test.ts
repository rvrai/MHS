/**
 * Unit tests for Zod validation schemas.
 * Sprint 1 — Covers Organization CRUD, Login, and Status change validators.
 */
import {
  createOrganizationSchema,
  updateOrganizationSchema,
  changeOrganizationStatusSchema,
  superAdminLoginSchema,
} from '../../shared/validators/organization.schema';

describe('Zod Validation Schemas', () => {
  // === Create Organization Schema ===
  describe('createOrganizationSchema', () => {
    const validPayload = {
      name: 'Sharma Multispeciality Hospital',
      code: 'SHARMA',
      ownerEmail: 'owner@sharma-hospital.com',
      ownerFirstName: 'Priya',
      ownerLastName: 'Sharma',
      subscription: { mode: 'monthly' as const, rate: 5000 },
    };

    it('should accept a valid organization creation payload', () => {
      const result = createOrganizationSchema.safeParse(validPayload);
      expect(result.success).toBe(true);
    });

    it('should accept with optional phone and features', () => {
      const result = createOrganizationSchema.safeParse({
        ...validPayload,
        ownerPhone: '9876543210',
        features: ['clinical', 'billing'],
      });
      expect(result.success).toBe(true);
    });

    it('should reject name shorter than 2 characters', () => {
      const result = createOrganizationSchema.safeParse({ ...validPayload, name: 'A' });
      expect(result.success).toBe(false);
    });

    it('should reject name longer than 200 characters', () => {
      const result = createOrganizationSchema.safeParse({ ...validPayload, name: 'X'.repeat(201) });
      expect(result.success).toBe(false);
    });

    it('should reject code with lowercase letters', () => {
      const result = createOrganizationSchema.safeParse({ ...validPayload, code: 'sharma' });
      expect(result.success).toBe(false);
    });

    it('should reject code with special characters', () => {
      const result = createOrganizationSchema.safeParse({ ...validPayload, code: 'SH@RMA' });
      expect(result.success).toBe(false);
    });

    it('should reject invalid email', () => {
      const result = createOrganizationSchema.safeParse({ ...validPayload, ownerEmail: 'not-an-email' });
      expect(result.success).toBe(false);
    });

    it('should reject negative subscription rate', () => {
      const result = createOrganizationSchema.safeParse({
        ...validPayload,
        subscription: { mode: 'monthly', rate: -100 },
      });
      expect(result.success).toBe(false);
    });

    it('should reject invalid subscription mode', () => {
      const result = createOrganizationSchema.safeParse({
        ...validPayload,
        subscription: { mode: 'weekly', rate: 100 },
      });
      expect(result.success).toBe(false);
    });

    it('should reject missing required fields', () => {
      const result = createOrganizationSchema.safeParse({ name: 'Test' });
      expect(result.success).toBe(false);
    });
  });

  // === Update Organization Schema ===
  describe('updateOrganizationSchema', () => {
    it('should accept partial update with only name', () => {
      const result = updateOrganizationSchema.safeParse({ name: 'Updated Hospital Name' });
      expect(result.success).toBe(true);
    });

    it('should accept empty object (no fields to update)', () => {
      const result = updateOrganizationSchema.safeParse({});
      expect(result.success).toBe(true);
    });

    it('should reject invalid hex color in settings', () => {
      const result = updateOrganizationSchema.safeParse({
        settings: { primaryColor: 'not-a-color' },
      });
      expect(result.success).toBe(false);
    });

    it('should accept valid hex color in settings', () => {
      const result = updateOrganizationSchema.safeParse({
        settings: { primaryColor: '#FF5733' },
      });
      expect(result.success).toBe(true);
    });

    it('should reject invalid date format', () => {
      const result = updateOrganizationSchema.safeParse({
        settings: { dateFormat: 'invalid-format' },
      });
      expect(result.success).toBe(false);
    });
  });

  // === Change Status Schema ===
  describe('changeOrganizationStatusSchema', () => {
    it('should accept valid status with reason', () => {
      const result = changeOrganizationStatusSchema.safeParse({
        status: 'onboarded',
        reason: 'Payment verified',
      });
      expect(result.success).toBe(true);
    });

    it('should accept valid status without reason', () => {
      const result = changeOrganizationStatusSchema.safeParse({ status: 'paused' });
      expect(result.success).toBe(true);
    });

    it('should reject invalid status', () => {
      const result = changeOrganizationStatusSchema.safeParse({ status: 'deleted' });
      expect(result.success).toBe(false);
    });

    it('should reject reason longer than 500 characters', () => {
      const result = changeOrganizationStatusSchema.safeParse({
        status: 'archived',
        reason: 'X'.repeat(501),
      });
      expect(result.success).toBe(false);
    });
  });

  // === Super Admin Login Schema ===
  describe('superAdminLoginSchema', () => {
    it('should accept valid login credentials', () => {
      const result = superAdminLoginSchema.safeParse({
        userId: 'admin',
        password: 'securePassword123',
      });
      expect(result.success).toBe(true);
    });

    it('should reject empty userId', () => {
      const result = superAdminLoginSchema.safeParse({ userId: '', password: 'pass' });
      expect(result.success).toBe(false);
    });

    it('should reject empty password', () => {
      const result = superAdminLoginSchema.safeParse({ userId: 'admin', password: '' });
      expect(result.success).toBe(false);
    });
  });
});
