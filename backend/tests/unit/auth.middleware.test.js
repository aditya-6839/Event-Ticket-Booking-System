import { describe, it, expect, jest } from '@jest/globals';
import { authenticate, requireRole } from '../../src/middleware/auth.middleware.js';
import { signToken } from '../../src/services/auth.service.js';
import { UnauthorizedError, ForbiddenError } from '../../src/errors/AppError.js';
function mockRes() {
    return {};
}
describe('authenticate middleware', () => {
    it('should call next with UnauthorizedError when no token is provided', () => {
        const req = { headers: {} };
        const next = jest.fn();
        authenticate(req, mockRes(), next);
        expect(next).toHaveBeenCalledWith(expect.any(UnauthorizedError));
    });
    it('should call next with UnauthorizedError when token is invalid', () => {
        const req = { headers: { authorization: 'Bearer invalid.token.here' } };
        const next = jest.fn();
        authenticate(req, mockRes(), next);
        expect(next).toHaveBeenCalledWith(expect.any(UnauthorizedError));
    });
    it('should attach req.user and call next() when token is valid', () => {
        const token = signToken('user-123', 'user');
        const req = { headers: { authorization: `Bearer ${token}` } };
        const next = jest.fn();
        authenticate(req, mockRes(), next);
        expect(next).toHaveBeenCalledWith();
        expect(req.user).toEqual({ id: 'user-123', role: 'user' });
    });
});
describe('requireRole middleware', () => {
    it('should call next with ForbiddenError for non-admin user', () => {
        const req = { user: { id: 'user-123', role: 'user' } };
        const next = jest.fn();
        requireRole('admin')(req, mockRes(), next);
        expect(next).toHaveBeenCalledWith(expect.any(ForbiddenError));
    });
    it('should call next() for admin user', () => {
        const req = { user: { id: 'admin-1', role: 'admin' } };
        const next = jest.fn();
        requireRole('admin')(req, mockRes(), next);
        expect(next).toHaveBeenCalledWith();
    });
});
//# sourceMappingURL=auth.middleware.test.js.map