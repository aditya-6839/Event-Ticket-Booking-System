import { describe, it, expect, beforeAll, afterEach, afterAll } from '@jest/globals';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import app from '../../src/app.js';
import { connectTestDB, clearTestDB, disconnectTestDB } from '../setup/testDb.js';
import { User } from '../../src/models/user.model.js';
import { Event } from '../../src/models/event.model.js';
import { signToken } from '../../src/services/auth.service.js';
let adminToken;
let userToken;
let user2Token;
beforeAll(async () => {
    await connectTestDB();
});
afterEach(async () => {
    await clearTestDB();
});
afterAll(async () => {
    await disconnectTestDB();
});
async function setupUsers() {
    const passwordHash = await bcrypt.hash('password123', 10);
    const admin = await User.create({
        name: 'Admin',
        email: 'admin@example.com',
        passwordHash,
        role: 'admin',
    });
    const user1 = await User.create({
        name: 'User 1',
        email: 'user1@example.com',
        passwordHash,
        role: 'user',
    });
    const user2 = await User.create({
        name: 'User 2',
        email: 'user2@example.com',
        passwordHash,
        role: 'user',
    });
    adminToken = signToken(String(admin._id), 'admin');
    userToken = signToken(String(user1._id), 'user');
    user2Token = signToken(String(user2._id), 'user');
}
const futureDate = (daysAhead = 10) => new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);
const pastDate = (daysAgo = 2) => new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
describe('POST /api/events/:id/book', () => {
    it('books tickets, stores totalPrice, and decreases seatsAvailable', async () => {
        await setupUsers();
        const event = await Event.create({
            code: 'BOOK-1',
            name: 'Rock Night',
            venue: 'Arena',
            category: 'concert',
            dateTime: futureDate(),
            ticketPrice: 500,
            seatsAvailable: 10,
        });
        const res = await request(app)
            .post(`/api/events/${event._id}/book`)
            .set('Authorization', `Bearer ${userToken}`)
            .send({ tickets: 3 });
        expect(res.status).toBe(201);
        expect(res.body.tickets).toBe(3);
        expect(res.body.totalPrice).toBe(1500);
        expect(res.body.status).toBe('confirmed');
        const updated = await Event.findById(event._id);
        expect(updated?.seatsAvailable).toBe(7);
    });
    it('rejects 0, negative, and fractional ticket counts without changing seats', async () => {
        await setupUsers();
        const event = await Event.create({
            code: 'BOOK-2',
            name: 'Show',
            venue: 'Hall',
            category: 'theatre',
            dateTime: futureDate(),
            ticketPrice: 200,
            seatsAvailable: 5,
        });
        for (const bad of [0, -2, 1.5, 'abc']) {
            const res = await request(app)
                .post(`/api/events/${event._id}/book`)
                .set('Authorization', `Bearer ${userToken}`)
                .send({ tickets: bad });
            expect(res.status).toBe(400);
        }
        const unchanged = await Event.findById(event._id);
        expect(unchanged?.seatsAvailable).toBe(5);
    });
    it('rejects booking exceeding available seats without changing seats', async () => {
        await setupUsers();
        const event = await Event.create({
            code: 'BOOK-3',
            name: 'Match',
            venue: 'Stadium',
            category: 'sports',
            dateTime: futureDate(),
            ticketPrice: 300,
            seatsAvailable: 2,
        });
        const res = await request(app)
            .post(`/api/events/${event._id}/book`)
            .set('Authorization', `Bearer ${userToken}`)
            .send({ tickets: 5 });
        expect(res.status).toBe(400);
        const unchanged = await Event.findById(event._id);
        expect(unchanged?.seatsAvailable).toBe(2);
    });
    it('rejects booking for past events', async () => {
        await setupUsers();
        const event = await Event.create({
            code: 'PAST-1',
            name: 'Old Show',
            venue: 'Hall',
            category: 'concert',
            dateTime: pastDate(),
            ticketPrice: 100,
            seatsAvailable: 10,
        });
        const res = await request(app)
            .post(`/api/events/${event._id}/book`)
            .set('Authorization', `Bearer ${userToken}`)
            .send({ tickets: 1 });
        expect(res.status).toBe(400);
    });
    it('allows only one booking when two users race for the last seat', async () => {
        await setupUsers();
        const event = await Event.create({
            code: 'RACE-1',
            name: 'Final Seat',
            venue: 'Arena',
            category: 'concert',
            dateTime: futureDate(),
            ticketPrice: 1000,
            seatsAvailable: 1,
        });
        const [res1, res2] = await Promise.all([
            request(app)
                .post(`/api/events/${event._id}/book`)
                .set('Authorization', `Bearer ${userToken}`)
                .send({ tickets: 1 }),
            request(app)
                .post(`/api/events/${event._id}/book`)
                .set('Authorization', `Bearer ${user2Token}`)
                .send({ tickets: 1 }),
        ]);
        const statuses = [res1.status, res2.status].sort();
        expect(statuses).toEqual([201, 400]);
        const updated = await Event.findById(event._id);
        expect(updated?.seatsAvailable).toBe(0);
    });
});
describe('POST /api/events/:id/add-seats', () => {
    it('admin can add seats; non-admin gets 403', async () => {
        await setupUsers();
        const event = await Event.create({
            code: 'SEAT-1',
            name: 'Conf',
            venue: 'Hall',
            category: 'conference',
            dateTime: futureDate(),
            ticketPrice: 400,
            seatsAvailable: 10,
        });
        const forbidden = await request(app)
            .post(`/api/events/${event._id}/add-seats`)
            .set('Authorization', `Bearer ${userToken}`)
            .send({ seats: 20 });
        expect(forbidden.status).toBe(403);
        const ok = await request(app)
            .post(`/api/events/${event._id}/add-seats`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({ seats: 20 });
        expect(ok.status).toBe(200);
        expect(ok.body.seatsAvailable).toBe(30);
    });
});
//# sourceMappingURL=booking.test.js.map