/**
 * Unit tests for archive middleware.
 * Validates DELETE→PATCH transformation for non-SA users
 * and pass-through for Super Admin.
 */
import { archiveMiddleware } from '../../shared/middleware/archive';
import { mockRequest, mockResponse, mockNext } from '../test-utils';

describe('Archive Middleware', () => {
  describe('when user is Super Admin', () => {
    it('should pass through DELETE requests unchanged', () => {
      const req = mockRequest({
        userId: 'sa-123',
        isSuperAdmin: true,
        userType: 'super_admin',
        panel: 'super-admin',
      });
      req.method = 'DELETE';
      const res = mockResponse();
      const next = mockNext();

      archiveMiddleware(req, res, next);

      expect(req.method).toBe('DELETE'); // Unchanged
      expect(next).toHaveBeenCalled();
    });

    it('should pass through GET requests unchanged', () => {
      const req = mockRequest({
        userId: 'sa-123',
        isSuperAdmin: true,
        userType: 'super_admin',
        panel: 'super-admin',
      });
      req.method = 'GET';
      const res = mockResponse();
      const next = mockNext();

      archiveMiddleware(req, res, next);

      expect(req.method).toBe('GET');
      expect(next).toHaveBeenCalled();
    });
  });

  describe('when user is NOT Super Admin', () => {
    it('should transform DELETE to PATCH with archive payload', () => {
      const req = mockRequest({
        userId: 'admin-123',
        isSuperAdmin: false,
        userType: 'admin',
        panel: 'admin',
      });
      req.method = 'DELETE';
      req.body = { someField: 'value' };
      const res = mockResponse();
      const next = mockNext();

      archiveMiddleware(req, res, next);

      expect(req.method).toBe('PATCH');
      expect(req.body).toEqual({
        someField: 'value',
        isArchived: true,
        archivedBy: 'admin-123',
        archivedAt: expect.any(Date),
      });
      expect((req as any).originalMethod).toBe('DELETE');
      expect(next).toHaveBeenCalled();
    });

    it('should not modify GET requests', () => {
      const req = mockRequest({
        userId: 'admin-123',
        isSuperAdmin: false,
        userType: 'admin',
        panel: 'admin',
      });
      req.method = 'GET';
      const res = mockResponse();
      const next = mockNext();

      archiveMiddleware(req, res, next);

      expect(req.method).toBe('GET');
      expect(next).toHaveBeenCalled();
    });

    it('should not modify POST requests', () => {
      const req = mockRequest({
        userId: 'admin-123',
        isSuperAdmin: false,
        userType: 'admin',
        panel: 'admin',
      });
      req.method = 'POST';
      const res = mockResponse();
      const next = mockNext();

      archiveMiddleware(req, res, next);

      expect(req.method).toBe('POST');
      expect(next).toHaveBeenCalled();
    });

    it('should preserve existing body fields when archiving', () => {
      const req = mockRequest({
        userId: 'staff-456',
        isSuperAdmin: false,
        userType: 'staff',
        panel: 'staff',
      });
      req.method = 'DELETE';
      req.body = { reason: 'no longer needed', note: 'archived per policy' };
      const res = mockResponse();
      const next = mockNext();

      archiveMiddleware(req, res, next);

      expect(req.body.reason).toBe('no longer needed');
      expect(req.body.note).toBe('archived per policy');
      expect(req.body.isArchived).toBe(true);
      expect(req.body.archivedBy).toBe('staff-456');
    });
  });
});
