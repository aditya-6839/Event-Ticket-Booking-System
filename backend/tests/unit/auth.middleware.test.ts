import { describe, it, expect, jest } from '@jest/globals';
import type { Request, Response, NextFunction } from 'express';
import { authenticate, requireRole } from '../../src/middleware/auth.middleware.js';
import { signToken } from '../../src/services/auth.service.js';
import { UnauthorizedError, ForbiddenError } from '../../src/errors/AppError.js';

function mockRes(): Response {
  return {} as Response;
}

describe('authenticate middleware', () => {
  it('should call next with UnauthorizedError when no token is provided', () => {
    const req = { headers: {} } as Request;
    const next = jest.fn() as unknown as NextFunction;

    authenticate(req, mockRes(), next);

    expect(next).toHaveBeenCalledWith(expect.any(UnauthorizedError));
  });

  it('should call next with UnauthorizedError when token is invalid', () => {
    const req = { headers: { authorization: 'Bearer invalid.token.here' } } as Request;
    const next = jest.fn() as unknown as NextFunction;

    authenticate(req, mockRes(), next);

    expect(next).toHaveBeenCalledWith(expect.any(UnauthorizedError));
  });

  it('should attach req.user and call next() when token is valid', () => {
    const token = signToken('user-123', 'user');
    const req = { headers: { authorization: `Bearer ${token}` } } as Request;
    const next = jest.fn() as unknown as NextFunction;

    authenticate(req, mockRes(), next);

    expect(next).toHaveBeenCalledWith();
    expect(req.user).toEqual({ id: 'user-123', role: 'user' });
  });
});

describe('requireRole middleware', () => {
  it('should call next with ForbiddenError for non-admin user', () => {
    const req = { user: { id: 'user-123', role: 'user' } } as Request;
    const next = jest.fn() as unknown as NextFunction;

    requireRole('admin')(req, mockRes(), next);

    expect(next).toHaveBeenCalledWith(expect.any(ForbiddenError));
  });

  it('should call next() for admin user', () => {
    const req = { user: { id: 'admin-1', role: 'admin' } } as Request;
    const next = jest.fn() as unknown as NextFunction;

    requireRole('admin')(req, mockRes(), next);

    expect(next).toHaveBeenCalledWith();
  });
});
