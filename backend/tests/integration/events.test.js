import { describe, it, expect, beforeAll, afterEach, afterAll } from '@jest/globals';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import app from '../../src/app.js';
import { connectTestDB, clearTestDB, disconnectTestDB } from '../setup/testDb.js';
import { User } from '../../src/models/user.model.js';
import { signToken } from '../../src/services/auth.service.js';
let adminToken;
let userToken;
beforeAll(async () => {
    await connectTestDB();
});
afterEach(async () => {
    await clearTestDB();
});
afterAll(async () => {
    await disconnectTestDB();
});
async function setupTokens() {
    const passwordHash = await bcrypt.hash('password123', 10);
    const admin = await User.create({
        name: 'Admin',
        email: 'admin@example.com',
        passwordHash,
        role: 'admin',
    });
    const user = await User.create({
        name: 'User',
        email: 'user@example.com',
        passwordHash,
        role: 'user',
    });
    adminToken = signToken(String(admin._id), 'admin');
    userToken = signToken(String(user._id), 'user');
}
const futureDate = (daysAhead) => new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000).toISOString();
const pastDate = (daysAgo) => new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();
describe('Events CRUD', () => {
    it('POST /api/events - admin can create an event', async () => {
        await setupTokens();
        const res = await request(app)
            .post('/api/events')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
            code: 'ROCK-01',
            name: 'Rock Night',
            venue: 'Main Arena',
            category: 'concert',
            dateTime: futureDate(10),
            ticketPrice: 1200,
            seatsAvailable: 100,
        });
        expect(res.status).toBe(201);
        expect(res.body.code).toBe('ROCK-01');
        expect(res.body.name).toBe('Rock Night');
    });
    it('POST /api/events - rejects unauthenticated (401) and non-admin (403)', async () => {
        await setupTokens();
        const noAuth = await request(app).post('/api/events').send({ code: 'X' });
        expect(noAuth.status).toBe(401);
        const userRes = await request(app)
            .post('/api/events')
            .set('Authorization', `Bearer ${userToken}`)
            .send({
            code: 'ROCK-01',
            name: 'Rock Night',
            venue: 'Main Arena',
            category: 'concert',
            dateTime: futureDate(10),
            ticketPrice: 1200,
            seatsAvailable: 100,
        });
        expect(userRes.status).toBe(403);
    });
    it('POST /api/events - rejects invalid fields (400) and duplicate code (409)', async () => {
        await setupTokens();
        const badRes = await request(app)
            .post('/api/events')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
            code: '',
            name: 'Bad Event',
            ticketPrice: -50,
        });
        expect(badRes.status).toBe(400);
        await request(app)
            .post('/api/events')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
            code: 'CONF-01',
            name: 'Tech Conf',
            venue: 'Hall A',
            category: 'conference',
            dateTime: futureDate(5),
            ticketPrice: 500,
            seatsAvailable: 50,
        });
        const dupRes = await request(app)
            .post('/api/events')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
            code: 'conf-01',
            name: 'Duplicate Conf',
            venue: 'Hall B',
            category: 'conference',
            dateTime: futureDate(6),
            ticketPrice: 600,
            seatsAvailable: 60,
        });
        expect(dupRes.status).toBe(409);
    });
    it('GET /api/events - returns only upcoming events sorted by dateTime', async () => {
        await setupTokens();
        await request(app)
            .post('/api/events')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
            code: 'PAST-01',
            name: 'Past Event',
            venue: 'Old Hall',
            category: 'theatre',
            dateTime: pastDate(2),
            ticketPrice: 300,
            seatsAvailable: 20,
        });
        await request(app)
            .post('/api/events')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
            code: 'FUT-02',
            name: 'Later Event',
            venue: 'Arena',
            category: 'sports',
            dateTime: futureDate(20),
            ticketPrice: 800,
            seatsAvailable: 40,
        });
        await request(app)
            .post('/api/events')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
            code: 'FUT-01',
            name: 'Sooner Event',
            venue: 'Arena',
            category: 'concert',
            dateTime: futureDate(5),
            ticketPrice: 500,
            seatsAvailable: 30,
        });
        const res = await request(app)
            .get('/api/events')
            .set('Authorization', `Bearer ${userToken}`);
        expect(res.status).toBe(200);
        expect(res.body).toHaveLength(2);
        expect(res.body[0].code).toBe('FUT-01');
        expect(res.body[1].code).toBe('FUT-02');
    });
    it('PUT /api/events/:id - admin can update, rejects duplicate code (409), non-admin (403)', async () => {
        await setupTokens();
        const create1 = await request(app)
            .post('/api/events')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
            code: 'EVT-1',
            name: 'Event 1',
            venue: 'Venue 1',
            category: 'concert',
            dateTime: futureDate(5),
            ticketPrice: 100,
            seatsAvailable: 10,
        });
        await request(app)
            .post('/api/events')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
            code: 'EVT-2',
            name: 'Event 2',
            venue: 'Venue 2',
            category: 'sports',
            dateTime: futureDate(6),
            ticketPrice: 200,
            seatsAvailable: 20,
        });
        const id1 = create1.body._id;
        // Non-admin forbidden
        const forbidden = await request(app)
            .put(`/api/events/${id1}`)
            .set('Authorization', `Bearer ${userToken}`)
            .send({ name: 'Hacked' });
        expect(forbidden.status).toBe(403);
        // Duplicate code rejected
        const dup = await request(app)
            .put(`/api/events/${id1}`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ code: 'EVT-2' });
        expect(dup.status).toBe(409);
        // Valid update keeping own code
        const ok = await request(app)
            .put(`/api/events/${id1}`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ code: 'EVT-1', name: 'Event 1 Updated' });
        expect(ok.status).toBe(200);
        expect(ok.body.name).toBe('Event 1 Updated');
    });
    it('DELETE /api/events/:id - admin can delete, non-admin (403), unknown (404)', async () => {
        await setupTokens();
        const created = await request(app)
            .post('/api/events')
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
            code: 'DEL-1',
            name: 'To Delete',
            venue: 'Venue',
            category: 'theatre',
            dateTime: futureDate(5),
            ticketPrice: 150,
            seatsAvailable: 25,
        });
        const id = created.body._id;
        const forbidden = await request(app)
            .delete(`/api/events/${id}`)
            .set('Authorization', `Bearer ${userToken}`);
        expect(forbidden.status).toBe(403);
        const delOk = await request(app)
            .delete(`/api/events/${id}`)
            .set('Authorization', `Bearer ${adminToken}`);
        expect(delOk.status).toBe(204);
        const notFound = await request(app)
            .delete(`/api/events/${id}`)
            .set('Authorization', `Bearer ${adminToken}`);
        expect(notFound.status).toBe(404);
    });
});
//# sourceMappingURL=events.test.js.map