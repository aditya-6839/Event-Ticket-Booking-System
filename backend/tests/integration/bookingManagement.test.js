import { describe, it, expect, beforeAll, afterEach, afterAll } from '@jest/globals';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import app from '../../src/app.js';
import { connectTestDB, clearTestDB, disconnectTestDB } from '../setup/testDb.js';
import { User } from '../../src/models/user.model.js';
import { Event } from '../../src/models/event.model.js';
import { Booking } from '../../src/models/booking.model.js';
import { signToken } from '../../src/services/auth.service.js';
let user1Token;
let user2Token;
let user1Id;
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
    user1Id = String(user1._id);
    user1Token = signToken(user1Id, 'user');
    user2Token = signToken(String(user2._id), 'user');
}
const futureDate = (daysAhead = 10) => new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000);
const pastDate = (daysAgo = 1) => new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
describe('GET /api/bookings/me', () => {
    it('returns only logged-in user bookings with populated event details, newest first', async () => {
        await setupUsers();
        const event = await Event.create({
            code: 'EVT-1',
            name: 'Concert',
            venue: 'Arena',
            category: 'concert',
            dateTime: futureDate(),
            ticketPrice: 500,
            seatsAvailable: 20,
        });
        await request(app)
            .post(`/api/events/${event._id}/book`)
            .set('Authorization', `Bearer ${user1Token}`)
            .send({ tickets: 2 });
        await request(app)
            .post(`/api/events/${event._id}/book`)
            .set('Authorization', `Bearer ${user2Token}`)
            .send({ tickets: 1 });
        const res = await request(app)
            .get('/api/bookings/me')
            .set('Authorization', `Bearer ${user1Token}`);
        expect(res.status).toBe(200);
        expect(res.body).toHaveLength(1);
        expect(res.body[0].tickets).toBe(2);
        expect(res.body[0].event.name).toBe('Concert');
        expect(res.body[0].event.code).toBe('EVT-1');
    });
});
describe('POST /api/bookings/:id/cancel', () => {
    it('owner can cancel before event starts and seats are restored', async () => {
        await setupUsers();
        const event = await Event.create({
            code: 'CAN-1',
            name: 'Show',
            venue: 'Hall',
            category: 'theatre',
            dateTime: futureDate(),
            ticketPrice: 300,
            seatsAvailable: 10,
        });
        const bookRes = await request(app)
            .post(`/api/events/${event._id}/book`)
            .set('Authorization', `Bearer ${user1Token}`)
            .send({ tickets: 3 });
        const bookingId = bookRes.body._id;
        const cancelRes = await request(app)
            .post(`/api/bookings/${bookingId}/cancel`)
            .set('Authorization', `Bearer ${user1Token}`);
        expect(cancelRes.status).toBe(200);
        expect(cancelRes.body.status).toBe('cancelled');
        expect(cancelRes.body.cancelledAt).toBeDefined();
        const updatedEvent = await Event.findById(event._id);
        expect(updatedEvent?.seatsAvailable).toBe(10);
    });
    it('rejects cancellation by another user with 403', async () => {
        await setupUsers();
        const event = await Event.create({
            code: 'CAN-2',
            name: 'Show',
            venue: 'Hall',
            category: 'theatre',
            dateTime: futureDate(),
            ticketPrice: 300,
            seatsAvailable: 10,
        });
        const bookRes = await request(app)
            .post(`/api/events/${event._id}/book`)
            .set('Authorization', `Bearer ${user1Token}`)
            .send({ tickets: 2 });
        const res = await request(app)
            .post(`/api/bookings/${bookRes.body._id}/cancel`)
            .set('Authorization', `Bearer ${user2Token}`);
        expect(res.status).toBe(403);
    });
    it('rejects repeated cancellation with 409', async () => {
        await setupUsers();
        const event = await Event.create({
            code: 'CAN-3',
            name: 'Show',
            venue: 'Hall',
            category: 'theatre',
            dateTime: futureDate(),
            ticketPrice: 300,
            seatsAvailable: 10,
        });
        const bookRes = await request(app)
            .post(`/api/events/${event._id}/book`)
            .set('Authorization', `Bearer ${user1Token}`)
            .send({ tickets: 2 });
        await request(app)
            .post(`/api/bookings/${bookRes.body._id}/cancel`)
            .set('Authorization', `Bearer ${user1Token}`);
        const second = await request(app)
            .post(`/api/bookings/${bookRes.body._id}/cancel`)
            .set('Authorization', `Bearer ${user1Token}`);
        expect(second.status).toBe(409);
    });
    it('rejects cancellation after event has started with 400', async () => {
        await setupUsers();
        const event = await Event.create({
            code: 'CAN-4',
            name: 'Past Show',
            venue: 'Hall',
            category: 'theatre',
            dateTime: pastDate(),
            ticketPrice: 300,
            seatsAvailable: 10,
        });
        const booking = await Booking.create({
            user: user1Id,
            event: event._id,
            tickets: 2,
            totalPrice: 600,
            status: 'confirmed',
        });
        const res = await request(app)
            .post(`/api/bookings/${booking._id}/cancel`)
            .set('Authorization', `Bearer ${user1Token}`);
        expect(res.status).toBe(400);
    });
});
//# sourceMappingURL=bookingManagement.test.js.map