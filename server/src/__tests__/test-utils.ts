import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from '../../shared/middleware/auth';

/**
 * Creates a mock Express Request with AuthRequest properties.
 */
export function mockRequest(overrides: Partial<AuthRequest['user']> = {}): AuthRequest {
  const req = {
    headers: {},
    params: {},
    query: {},
    body: {},
    method: 'GET',
    user: overrides.userId
      ? {
          userId: 'user-123',
          organizationId: 'org-456',
          branchId: null,
          userType: 'admin' as const,
          isSuperAdmin: false,
          roles: [],
          panel: 'admin',
          ...overrides,
        }
      : undefined,
  } as unknown as AuthRequest;

  return req;
}

/**
 * Creates a mock Express Response with jest.fn() for all methods.
 */
export function mockResponse(): Response {
  const res = {} as Response;
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  res.send = jest.fn().mockReturnValue(res);
  res.setHeader = jest.fn().mockReturnValue(res);
  return res;
}

/**
 * Creates a mock Express NextFunction.
 */
export function mockNext(): NextFunction {
  return jest.fn();
}

/**
 * Mocks the jsonwebtoken module for auth testing.
 */
export function mockJwtVerify(returnValue: any) {
  const jwt = require('jsonwebtoken');
  (jwt.verify as jest.Mock).mockReturnValue(returnValue);
}

/**
 * Mocks the jsonwebtoken module to throw an error.
 */
export function mockJwtVerifyError(error: Error) {
  const jwt = require('jsonwebtoken');
  (jwt.verify as jest.Mock).mockImplementation(() => {
    throw error;
  });
}
