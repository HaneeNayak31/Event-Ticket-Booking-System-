import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from './app.js';

describe('API security boundaries', () => {
  it('reports health without requiring the database', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });

  it('rejects personal bookings without authentication', async () => {
    const response = await request(app).get('/api/bookings/me');
    expect(response.status).toBe(401);
  });

  it('rejects admin event creation without authentication', async () => {
    const response = await request(app).post('/api/events').send({});
    expect(response.status).toBe(401);
  });
});
