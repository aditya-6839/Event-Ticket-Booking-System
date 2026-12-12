import { describe, it, expect, beforeAll, afterEach, afterAll } from '@jest/globals';
import request from 'supertest';
import app from '../../src/app.js';
import { connectTestDB, clearTestDB, disconnectTestDB } from '../setup/testDb.js';
import { User } from '../../src/models/user.model.js';
beforeAll(async () => {
    await connectTestDB();
});
afterEach(async () => {
    await clearTestDB();
});
afterAll(async () => {
    await disconnectTestDB();
});
describe('POST /api/auth/register', () => {
    it('should register a new user and return 201 without passwordHash', async () => {
        const res = await request(app).post('/api/auth/register').send({
            name: 'Alice',
            email: 'alice@example.com',
            password: 'password123',
        });
        expect(res.status).toBe(201);
        expect(res.body.user).toBeDefined();
        expect(res.body.user.email).toBe('alice@example.com');
        expect(res.body.user.name).toBe('Alice');
        expect(res.body.user.role).toBe('user');
        expect(res.body.user.passwordHash).toBeUndefined();
        expect(res.body.token).toBeDefined();
        const dbUser = await User.findOne({ email: 'alice@example.com' });
        expect(dbUser).not.toBeNull();
        expect(dbUser?.passwordHash).not.toBe('password123');
    });
    it('should reject invalid registration input with 400', async () => {
        const res = await request(app).post('/api/auth/register').send({
            name: '',
            email: 'not-an-email',
            password: '123',
        });
        expect(res.status).toBe(400);
        expect(res.body.error).toBeDefined();
    });
    it('should reject duplicate email addresses with 409', async () => {
        await request(app).post('/api/auth/register').send({
            name: 'Alice',
            email: 'alice@example.com',
            password: 'password123',
        });
        const res = await request(app).post('/api/auth/register').send({
            name: 'Alice Two',
            email: 'alice@example.com',
            password: 'password456',
        });
        expect(res.status).toBe(409);
        expect(res.body.error.code).toBe('CONFLICT');
    });
    it('should always assign role "user" even if role "admin" is sent', async () => {
        const res = await request(app).post('/api/auth/register').send({
            name: 'Mallory',
            email: 'mallory@example.com',
            password: 'password123',
            role: 'admin',
        });
        expect(res.status).toBe(201);
        expect(res.body.user.role).toBe('user');
    });
});
describe('POST /api/auth/login', () => {
    it('should login with valid credentials and return 200 with JWT', async () => {
        await request(app).post('/api/auth/register').send({
            name: 'Bob',
            email: 'bob@example.com',
            password: 'password123',
        });
        const res = await request(app).post('/api/auth/login').send({
            email: 'bob@example.com',
            password: 'password123',
        });
        expect(res.status).toBe(200);
        expect(res.body.token).toBeDefined();
        expect(res.body.user.email).toBe('bob@example.com');
        expect(res.body.user.passwordHash).toBeUndefined();
    });
    it('should reject wrong password with 401', async () => {
        await request(app).post('/api/auth/register').send({
            name: 'Bob',
            email: 'bob@example.com',
            password: 'password123',
        });
        const res = await request(app).post('/api/auth/login').send({
            email: 'bob@example.com',
            password: 'wrongpassword',
        });
        expect(res.status).toBe(401);
    });
    it('should reject unknown email with 401', async () => {
        const res = await request(app).post('/api/auth/login').send({
            email: 'nobody@example.com',
            password: 'password123',
        });
        expect(res.status).toBe(401);
    });
});
//# sourceMappingURL=auth.test.js.map