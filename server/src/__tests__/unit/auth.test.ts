/**
 * Unit tests for the auth middleware.
 * Validates JWT verification, token expiry, panel validation, and token generation.
 */
import jwt from 'jsonwebtoken';
import { authMiddleware, generateToken } from '../../shared/middleware/auth';
import { mockRequest, mockResponse, mockNext } from '../test-utils';

// Mock jsonwebtoken
jest.mock('jsonwebtoken', () => ({
  verify: jest.fn(),
  sign: jest.fn(),
}));

// Mock crypto for jti generation
jest.mock('crypto', () => ({
  ...jest.requireActual('crypto'),
  randomUUID: jest.fn(() => 'test-jti-123'),
}));

describe('Auth Middleware', () => {
  const panel = 'admin';
  const middleware = authMiddleware(panel);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // === Missing Token ===
  describe('when no authorization header is present', () => {
    it('should return 401 with AUTH_REQUIRED error', () => {
      const req = mockRequest();
      req.headers = {};
      const res = mockResponse();
      const next = mockNext();

      middleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: expect.objectContaining({
            code: 'AUTH_REQUIRED',
          }),
        })
      );
      expect(next).not.toHaveBeenCalled();
    });
  });

  // === Invalid Token Format ===
  describe('when authorization header has wrong format', () => {
    it('should return 401 when not starting with Bearer', () => {
      const req = mockRequest();
      req.headers = { authorization: 'Basic abc123' };
      const res = mockResponse();
      const next = mockNext();

      middleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
    });
  });

  // === Valid Token ===
  describe('when valid token is provided', () => {
    it('should attach user context and call next()', () => {
      const decodedToken = {
        sub: 'user-123',
        orgId: 'org-456',
        branchId: null,
        userType: 'admin',
        isSuperAdmin: false,
        roles: ['role-1'],
        aud: 'admin',
      };

      (jwt.verify as jest.Mock).mockReturnValue(decodedToken);

      const req = mockRequest();
      req.headers = { authorization: 'Bearer valid-token' };
      const res = mockResponse();
      const next = mockNext();

      middleware(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(req.user).toBeDefined();
      expect(req.user?.userId).toBe('user-123');
      expect(req.user?.organizationId).toBe('org-456');
      expect(req.user?.userType).toBe('admin');
      expect(req.user?.isSuperAdmin).toBe(false);
      expect(req.user?.roles).toEqual(['role-1']);
      expect(req.user?.panel).toBe('admin');
    });

    it('should detect impersonation context', () => {
      const decodedToken = {
        sub: 'target-user',
        orgId: 'org-456',
        userType: 'staff',
        isSuperAdmin: false,
        roles: ['role-2'],
        aud: 'admin',
        impersonatedBy: 'super-admin-789',
      };

      (jwt.verify as jest.Mock).mockReturnValue(decodedToken);

      const req = mockRequest();
      req.headers = { authorization: 'Bearer impersonation-token' };
      const res = mockResponse();
      const next = mockNext();

      middleware(req, res, next);

      expect(next).toHaveBeenCalled();
      expect(req.user?.isImpersonating).toBe(true);
      expect(req.user?.impersonatedBy).toBe('super-admin-789');
    });
  });

  // === Token Expired ===
  describe('when token is expired', () => {
    it('should return 401 with TOKEN_EXPIRED error', () => {
      const error = new Error('jwt expired');
      error.name = 'TokenExpiredError';
      (jwt.verify as jest.Mock).mockImplementation(() => {
        throw error;
      });

      const req = mockRequest();
      req.headers = { authorization: 'Bearer expired-token' };
      const res = mockResponse();
      const next = mockNext();

      middleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: expect.objectContaining({
            code: 'TOKEN_EXPIRED',
          }),
        })
      );
    });
  });

  // === Invalid Token ===
  describe('when token is invalid', () => {
    it('should return 401 with INVALID_TOKEN error', () => {
      (jwt.verify as jest.Mock).mockImplementation(() => {
        throw new Error('invalid signature');
      });

      const req = mockRequest();
      req.headers = { authorization: 'Bearer bad-token' };
      const res = mockResponse();
      const next = mockNext();

      middleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(401);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: expect.objectContaining({
            code: 'INVALID_TOKEN',
          }),
        })
      );
    });
  });

  // === Wrong Panel ===
  describe('when token audience does not match panel', () => {
    it('should return 403 with WRONG_PANEL error', () => {
      const decodedToken = {
        sub: 'user-123',
        orgId: 'org-456',
        userType: 'staff',
        isSuperAdmin: false,
        roles: [],
        aud: 'staff', // Token is for staff panel, but middleware is for admin
      };

      (jwt.verify as jest.Mock).mockReturnValue(decodedToken);

      const req = mockRequest();
      req.headers = { authorization: 'Bearer staff-token' };
      const res = mockResponse();
      const next = mockNext();

      middleware(req, res, next);

      expect(res.status).toHaveBeenCalledWith(403);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: false,
          error: expect.objectContaining({
            code: 'WRONG_PANEL',
          }),
        })
      );
    });

    it('should allow aud: "all" tokens on any panel', () => {
      const decodedToken = {
        sub: 'user-123',
        orgId: null,
        userType: 'super_admin',
        isSuperAdmin: true,
        roles: [],
        aud: 'all',
      };

      (jwt.verify as jest.Mock).mockReturnValue(decodedToken);

      const req = mockRequest();
      req.headers = { authorization: 'Bearer sa-token' };
      const res = mockResponse();
      const next = mockNext();

      middleware(req, res, next);

      expect(next).toHaveBeenCalled();
    });
  });
});

// === Token Generation ===
describe('generateToken()', () => {
  it('should call jwt.sign with correct payload', () => {
    (jwt.sign as jest.Mock).mockReturnValue('generated-token');

    const token = generateToken({
      userId: 'user-123',
      organizationId: 'org-456',
      userType: 'admin',
      panel: 'admin',
    });

    expect(jwt.sign).toHaveBeenCalledWith(
      expect.objectContaining({
        sub: 'user-123',
        orgId: 'org-456',
        userType: 'admin',
        aud: 'admin',
        isSuperAdmin: false,
        roles: [],
      }),
      expect.any(String),
      expect.objectContaining({
        expiresIn: expect.any(String),
        jwtid: expect.any(String),
      })
    );
    expect(token).toBe('generated-token');
  });
});
