/**
 * Integration tests for Admin Panel middleware chain and route wiring.
 * Verifies: auth → tenant → archive → controller execution order.
 */
import { authMiddleware } from '../../shared/middleware/auth';
import { tenantMiddleware } from '../../shared/middleware/tenant';
import { archiveMiddleware } from '../../shared/middleware/archive';
import { mockRequest, mockResponse, mockNext } from '../test-utils';
import jwt from 'jsonwebtoken';

jest.mock('jsonwebtoken', () => ({
  verify: jest.fn(),
  sign: jest.fn(),
}));

describe('Admin Panel — Middleware Chain', () => {
  describe('Full middleware execution order', () => {
    it('should process auth → tenant → archive in correct sequence for admin user', () => {
      const req = mockRequest({
        userId: 'admin-123',
        organizationId: 'org-456',
        isSuperAdmin: false,
        userType: 'admin',
        panel: 'admin',
      });
      req.method = 'DELETE';
      req.headers = { authorization: 'Bearer valid-token' };

      // Simulate auth middleware (mock JWT verify)
      const jwt = require('jsonwebtoken');
      (jwt.verify as jest.Mock).mockReturnValue({
        sub: 'admin-123',
        orgId: 'org-456',
        userType: 'admin',
        isSuperAdmin: false,
        roles: ['role-1'],
        aud: 'admin',
      });

      const res = mockResponse();

      // Step 1: Auth middleware sets req.user
      authMiddleware('admin')(req, res, () => {
        expect(req.user).toBeDefined();
        expect(req.user?.organizationId).toBe('org-456');

        // Step 2: Tenant middleware validates orgId
        tenantMiddleware(req, res, () => {
          // Step 3: Archive middleware transforms DELETE → PATCH
          archiveMiddleware(req, res, () => {
            expect(req.method).toBe('PATCH');
            expect(req.body.isArchived).toBe(true);
          });
        });
      });
    });
  });

  describe('Admin panel — no Super Admin bypass', () => {
    it('should enforce orgId for admin users', () => {
      const req = mockRequest({
        userId: 'admin-123',
        isSuperAdmin: false,
        organizationId: null,
        userType: 'admin',
        panel: 'admin',
      });
      const res = mockResponse();
      const next = mockNext();

      tenantMiddleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: expect.objectContaining({ code: 'ORG_REQUIRED' }),
        })
      );
    });
  });

  describe('Admin panel — all 4 panels have unique ports', () => {
    it('should configure Super Admin on port 3001', () => {
      const { config } = require('../../config/env');
      expect(config.ports.superAdmin).toBe(3001);
    });

    it('should configure Admin on port 3002', () => {
      const { config } = require('../../config/env');
      expect(config.ports.admin).toBe(3002);
    });

    it('should configure Staff on port 3003', () => {
      const { config } = require('../../config/env');
      expect(config.ports.staff).toBe(3003);
    });

    it('should configure Customer on port 3004', () => {
      const { config } = require('../../config/env');
      expect(config.ports.customer).toBe(3004);
    });
  });
});
