import { describe, it, expect } from '@jest/globals';
import request from 'supertest';
import app from '../../src/app.js';
describe('GET /health', () => {
    it('should return 200 OK with status ok', async () => {
        const res = await request(app).get('/health');
        expect(res.status).toBe(200);
        expect(res.body).toEqual({ status: 'ok' });
    });
});
//# sourceMappingURL=health.test.js.map