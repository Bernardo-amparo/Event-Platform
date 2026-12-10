const request = require('supertest');
const app = require('../src/app');

describe('API base', () => {
  it('GET /api/health responde 200', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});