/**
 * Unit tests for tenant isolation middleware.
 * Verifies orgId enforcement and Super Admin bypass.
 */
import { tenantMiddleware } from '../../shared/middleware/tenant';
import { mockRequest, mockResponse, mockNext } from '../test-utils';

describe('Tenant Middleware', () => {
  describe('when user is Super Admin', () => {
    it('should call next() without orgId check', () => {
      const req = mockRequest({
        userId: 'sa-123',
        isSuperAdmin: true,
        organizationId: null,
        userType: 'super_admin',
        panel: 'super-admin',
      });
      const res = mockResponse();
      const next = mockNext();

      tenantMiddleware(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(res.status).not.toHaveBeenCalled();
    });
  });

  describe('when user is NOT Super Admin', () => {
    it('should call next() when organizationId is present', () => {
      const req = mockRequest({
        userId: 'admin-123',
        isSuperAdmin: false,
        organizationId: 'org-456',
        userType: 'admin',
        panel: 'admin',
      });
      const res = mockResponse();
      const next = mockNext();

      tenantMiddleware(req, res, next);

      expect(next).toHaveBeenCalled();
    });

    it('should return 403 when organizationId is null', () => {
      const req = mockRequest({
        userId: 'admin-123',
        isSuperAdmin: false,
        organizationId: null, // Missing orgId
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
          error: expect.objectContaining({
            code: 'ORG_REQUIRED',
          }),
        })
      );
      expect(next).not.toHaveBeenCalled();
    });

    it('should return 403 when organizationId is undefined', () => {
      const req = mockRequest({
        userId: 'admin-123',
        isSuperAdmin: false,
        organizationId: undefined as any,
        userType: 'admin',
        panel: 'admin',
      });
      const res = mockResponse();
      const next = mockNext();

      tenantMiddleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
    });

    it('should reject staff users without orgId', () => {
      const req = mockRequest({
        userId: 'staff-123',
        isSuperAdmin: false,
        organizationId: null,
        userType: 'staff',
        panel: 'staff',
      });
      const res = mockResponse();
      const next = mockNext();

      tenantMiddleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
    });

    it('should reject customer users without orgId', () => {
      const req = mockRequest({
        userId: 'customer-123',
        isSuperAdmin: false,
        organizationId: null,
        userType: 'customer',
        panel: 'customer',
      });
      const res = mockResponse();
      const next = mockNext();

      tenantMiddleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
    });
  });
});
