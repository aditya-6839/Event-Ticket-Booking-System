import { describe, it, expect, beforeAll, afterEach, afterAll } from '@jest/globals';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import app from '../../src/app.js';
import { connectTestDB, clearTestDB, disconnectTestDB } from '../setup/testDb.js';
import { User } from '../../src/models/user.model.js';
import { Event } from '../../src/models/event.model.js';
import { signToken } from '../../src/services/auth.service.js';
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
async function seedEvents() {
    const passwordHash = await bcrypt.hash('password123', 10);
    const user = await User.create({
        name: 'User',
        email: 'user@example.com',
        passwordHash,
        role: 'user',
    });
    userToken = signToken(String(user._id), 'user');
    await Event.create([
        {
            code: 'ROCK-1',
            name: 'Rock Concert Live',
            venue: 'Madison Square',
            category: 'concert',
            dateTime: new Date('2027-05-10T19:00:00Z'),
            ticketPrice: 1500,
            seatsAvailable: 50,
        },
        {
            code: 'TECH-1',
            name: 'AI Tech Summit',
            venue: 'Convention Center',
            category: 'conference',
            dateTime: new Date('2027-06-15T09:00:00Z'),
            ticketPrice: 3000,
            seatsAvailable: 100,
        },
        {
            code: 'FOOT-1',
            name: 'Championship Final',
            venue: 'National Stadium',
            category: 'sports',
            dateTime: new Date('2027-07-20T18:00:00Z'),
            ticketPrice: 800,
            seatsAvailable: 200,
        },
    ]);
}
describe('GET /api/events/search', () => {
    it('filters by name (partial, case-insensitive)', async () => {
        await seedEvents();
        const res = await request(app)
            .get('/api/events/search?name=rock')
            .set('Authorization', `Bearer ${userToken}`);
        expect(res.status).toBe(200);
        expect(res.body).toHaveLength(1);
        expect(res.body[0].code).toBe('ROCK-1');
    });
    it('filters by venue (partial, case-insensitive)', async () => {
        await seedEvents();
        const res = await request(app)
            .get('/api/events/search?venue=stadium')
            .set('Authorization', `Bearer ${userToken}`);
        expect(res.status).toBe(200);
        expect(res.body).toHaveLength(1);
        expect(res.body[0].code).toBe('FOOT-1');
    });
    it('filters by category', async () => {
        await seedEvents();
        const res = await request(app)
            .get('/api/events/search?category=conference')
            .set('Authorization', `Bearer ${userToken}`);
        expect(res.status).toBe(200);
        expect(res.body).toHaveLength(1);
        expect(res.body[0].code).toBe('TECH-1');
    });
    it('filters by date range and price range', async () => {
        await seedEvents();
        const res = await request(app)
            .get('/api/events/search?startDate=2027-05-01&endDate=2027-06-30&minPrice=1000&maxPrice=2000')
            .set('Authorization', `Bearer ${userToken}`);
        expect(res.status).toBe(200);
        expect(res.body).toHaveLength(1);
        expect(res.body[0].code).toBe('ROCK-1');
    });
    it('returns empty array when no events match', async () => {
        await seedEvents();
        const res = await request(app)
            .get('/api/events/search?name=nonexistent')
            .set('Authorization', `Bearer ${userToken}`);
        expect(res.status).toBe(200);
        expect(res.body).toEqual([]);
    });
    it('returns 400 for invalid filter parameters', async () => {
        await seedEvents();
        const res = await request(app)
            .get('/api/events/search?minPrice=-10')
            .set('Authorization', `Bearer ${userToken}`);
        expect(res.status).toBe(400);
    });
});
//# sourceMappingURL=eventSearch.test.js.map