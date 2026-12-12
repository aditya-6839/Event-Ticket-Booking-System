import { z } from 'zod';
import { registerUser, loginUser } from '../services/auth.service.js';
import { BadRequestError } from '../errors/AppError.js';
const registerSchema = z.object({
    name: z.string().trim().min(1, 'Name is required'),
    email: z.string().trim().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
});
export async function register(req, res, next) {
    try {
        const parsed = registerSchema.safeParse(req.body);
        if (!parsed.success) {
            const message = parsed.error.issues.map((i) => i.message).join(', ');
            throw new BadRequestError(message, 'VALIDATION_ERROR');
        }
        const { name, email, password } = parsed.data;
        const result = await registerUser(name, email, password);
        res.status(201).json(result);
    }
    catch (error) {
        next(error);
    }
}
const loginSchema = z.object({
    email: z.string().trim().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
});
export async function login(req, res, next) {
    try {
        const parsed = loginSchema.safeParse(req.body);
        if (!parsed.success) {
            const message = parsed.error.issues.map((i) => i.message).join(', ');
            throw new BadRequestError(message, 'VALIDATION_ERROR');
        }
        const { email, password } = parsed.data;
        const result = await loginUser(email, password);
        res.status(200).json(result);
    }
    catch (error) {
        next(error);
    }
}
//# sourceMappingURL=auth.controller.js.map