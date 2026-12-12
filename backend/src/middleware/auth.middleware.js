import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { UnauthorizedError, ForbiddenError } from '../errors/AppError.js';
export function authenticate(req, _res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        next(new UnauthorizedError('Authentication token required'));
        return;
    }
    const token = authHeader.slice(7);
    try {
        const payload = jwt.verify(token, env.jwtSecret);
        req.user = { id: payload.sub, role: payload.role };
        next();
    }
    catch {
        next(new UnauthorizedError('Invalid or expired token'));
    }
}
export function requireRole(role) {
    return (req, _res, next) => {
        if (!req.user || req.user.role !== role) {
            next(new ForbiddenError('Insufficient permissions'));
            return;
        }
        next();
    };
}
//# sourceMappingURL=auth.middleware.js.map