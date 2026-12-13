import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Role } from '@prisma/client';
import { app } from './app.js';
import { createToken, hashPassword } from './auth.js';
import { prisma } from './prisma.js';

const databaseTests = describe.skipIf(process.env.RUN_DB_TESTS !== 'true');

databaseTests('PostgreSQL booking flow', () => {
  let adminToken: string;
  let eventId: string;
  let firstToken: string;
  let secondToken: string;

  beforeAll(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();

    const admin = await prisma.user.create({ data: { name: 'Integration Admin', email: 'integration-admin@example.com', passwordHash: await hashPassword('Password123!'), role: Role.ADMIN } });
    adminToken = createToken({ id: admin.id, email: admin.email, role: admin.role });

    const first = await request(app).post('/api/auth/register').send({ name: 'First User', email: 'integration-first@example.com', password: 'Password123!' });
    const second = await request(app).post('/api/auth/register').send({ name: 'Second User', email: 'integration-second@example.com', password: 'Password123!' });
    firstToken = first.body.token;
    secondToken = second.body.token;

    const event = await request(app).post('/api/events').set('Authorization', `Bearer ${adminToken}`).send({ eventCode: 'INTEGRATION-ONE', name: 'Integration Event', venue: 'Test Hall', category: 'Test', eventDatetime: new Date(Date.now() + 86_400_000).toISOString(), ticketPrice: 1500, seatsAvailable: 1 });
    expect(event.status).toBe(201);
    eventId = event.body.id;
  });

  afterAll(async () => { await prisma.$disconnect(); });

  it('registers and authenticates users with invalid-login protection', async () => {
    const login = await request(app).post('/api/auth/login').send({ email: 'integration-first@example.com', password: 'Password123!' });
    expect(login.status).toBe(200);
    expect(login.body.token).toEqual(expect.any(String));
    const invalid = await request(app).post('/api/auth/login').send({ email: 'integration-first@example.com', password: 'wrong-password' });
    expect(invalid.status).toBe(401);
  });

  it('enforces admin-only event management and validates combined search filters', async () => {
    const denied = await request(app).post('/api/events').set('Authorization', `Bearer ${firstToken}`).send({});
    expect(denied.status).toBe(403);

    const search = await request(app).get('/api/events/search').query({ name: 'Integration', category: 'Test', maxPrice: 200000, from: new Date().toISOString(), to: new Date(Date.now() + 2 * 86_400_000).toISOString() });
    expect(search.status).toBe(200);
    expect(search.body.some((event: { id: string }) => event.id === eventId)).toBe(true);

    const invalidRange = await request(app).get('/api/events/search').query({ from: '2026-12-20', to: '2026-12-01' });
    expect(invalidRange.status).toBe(400);
  });

  it('rejects duplicate event codes on create and update', async () => {
    const duplicateCreate = await request(app).post('/api/events').set('Authorization', `Bearer ${adminToken}`).send({ eventCode: 'INTEGRATION-ONE', name: 'Duplicate', venue: 'Test Hall', category: 'Test', eventDatetime: new Date(Date.now() + 86_400_000).toISOString(), ticketPrice: 1500, seatsAvailable: 2 });
    expect(duplicateCreate.status).toBe(409);

    const other = await request(app).post('/api/events').set('Authorization', `Bearer ${adminToken}`).send({ eventCode: 'INTEGRATION-TWO', name: 'Second Event', venue: 'Other Hall', category: 'Test', eventDatetime: new Date(Date.now() + 86_400_000).toISOString(), ticketPrice: 1500, seatsAvailable: 2 });
    expect(other.status).toBe(201);
    const duplicateUpdate = await request(app).put(`/api/events/${other.body.id}`).set('Authorization', `Bearer ${adminToken}`).send({ eventCode: 'INTEGRATION-ONE' });
    expect(duplicateUpdate.status).toBe(409);
  });

  it('validates booking quantities and preserves inventory on rejection', async () => {
    for (const tickets of [0, -2, 1.5, 'two']) {
      const response = await request(app).post(`/api/events/${eventId}/book`).set('Authorization', `Bearer ${firstToken}`).send({ tickets });
      expect(response.status).toBe(400);
    }
    const eventBefore = await prisma.event.findUniqueOrThrow({ where: { id: eventId } });
    const tooMany = await request(app).post(`/api/events/${eventId}/book`).set('Authorization', `Bearer ${firstToken}`).send({ tickets: eventBefore.seatsAvailable + 1 });
    expect(tooMany.status).toBe(400);
    const eventAfter = await prisma.event.findUniqueOrThrow({ where: { id: eventId } });
    expect(eventAfter.seatsAvailable).toBe(eventBefore.seatsAvailable);
  });

  it('rejects past events and supports atomic admin seat additions', async () => {
    const past = await request(app).post('/api/events').set('Authorization', `Bearer ${adminToken}`).send({ eventCode: 'INTEGRATION-PAST', name: 'Past Event', venue: 'Old Hall', category: 'Test', eventDatetime: new Date(Date.now() - 60_000).toISOString(), ticketPrice: 1500, seatsAvailable: 5 });
    const pastBooking = await request(app).post(`/api/events/${past.body.id}/book`).set('Authorization', `Bearer ${firstToken}`).send({ tickets: 1 });
    expect(pastBooking.status).toBe(400);

    const addable = await request(app).post('/api/events').set('Authorization', `Bearer ${adminToken}`).send({ eventCode: 'INTEGRATION-SEATS', name: 'Seat Event', venue: 'Main Hall', category: 'Test', eventDatetime: new Date(Date.now() + 86_400_000).toISOString(), ticketPrice: 1500, seatsAvailable: 2 });
    const denied = await request(app).post(`/api/events/${addable.body.id}/add-seats`).set('Authorization', `Bearer ${firstToken}`).send({ seats: 3 });
    expect(denied.status).toBe(403);
    const added = await request(app).post(`/api/events/${addable.body.id}/add-seats`).set('Authorization', `Bearer ${adminToken}`).send({ seats: 3 });
    expect(added.status).toBe(200);
    expect(added.body.seatsAvailable).toBe(5);
  });

  it('returns the original booking for an idempotent retry', async () => {
    const idempotentEvent = await request(app).post('/api/events').set('Authorization', `Bearer ${adminToken}`).send({ eventCode: 'INTEGRATION-IDEMPOTENT', name: 'Retry Safe Event', venue: 'Retry Hall', category: 'Test', eventDatetime: new Date(Date.now() + 86_400_000).toISOString(), ticketPrice: 2200, seatsAvailable: 4 });
    const key = 'booking-retry-001';
    const first = await request(app).post(`/api/events/${idempotentEvent.body.id}/book`).set('Authorization', `Bearer ${firstToken}`).set('Idempotency-Key', key).send({ tickets: 2 });
    const retry = await request(app).post(`/api/events/${idempotentEvent.body.id}/book`).set('Authorization', `Bearer ${firstToken}`).set('Idempotency-Key', key).send({ tickets: 2 });
    expect(first.status).toBe(201);
    expect(first.body.bookingRef).toMatch(/^CUE-[A-Z0-9]{6}$/);
    expect(retry.status).toBe(200);
    expect(retry.body.id).toBe(first.body.id);
    const remaining = await prisma.event.findUniqueOrThrow({ where: { id: idempotentEvent.body.id } });
    expect(remaining.seatsAvailable).toBe(2);
  });

  it('allows only one of two simultaneous requests to take the final seat', async () => {
    const responses = await Promise.all([
      request(app).post(`/api/events/${eventId}/book`).set('Authorization', `Bearer ${firstToken}`).send({ tickets: 1 }),
      request(app).post(`/api/events/${eventId}/book`).set('Authorization', `Bearer ${secondToken}`).send({ tickets: 1 }),
    ]);
    expect(responses.map((response) => response.status).sort()).toEqual([201, 400]);
  });

  it('isolates booking history and restores seats on cancellation', async () => {
    const firstHistory = await request(app).get('/api/bookings/me').set('Authorization', `Bearer ${firstToken}`);
    const secondHistory = await request(app).get('/api/bookings/me').set('Authorization', `Bearer ${secondToken}`);
    const firstEventBooking = firstHistory.body.find((booking: { event: { id: string } }) => booking.event.id === eventId);
    const secondEventBooking = secondHistory.body.find((booking: { event: { id: string } }) => booking.event.id === eventId);
    const winnerToken = firstEventBooking ? firstToken : secondToken;
    const winnerBooking = firstEventBooking ?? secondEventBooking;
    expect(Boolean(firstEventBooking) !== Boolean(secondEventBooking)).toBe(true);
    expect(winnerBooking).toBeDefined();
    if (!winnerBooking) throw new Error('Expected one user to win the final-seat booking race');

    expect(winnerBooking.totalPrice).toBe(1500);
    await prisma.event.update({ where: { id: eventId }, data: { ticketPrice: 9999 } });
    const lockedBooking = await prisma.booking.findUniqueOrThrow({ where: { id: winnerBooking.id } });
    expect(lockedBooking.totalPrice).toBe(1500);

    const cancelled = await request(app).post(`/api/bookings/${winnerBooking.id}/cancel`).set('Authorization', `Bearer ${winnerToken}`);
    expect(cancelled.status).toBe(200);
    expect(cancelled.body.status).toBe('CANCELLED');

    const event = await prisma.event.findUniqueOrThrow({ where: { id: eventId } });
    expect(event.seatsAvailable).toBe(1);
    const repeated = await request(app).post(`/api/bookings/${winnerBooking.id}/cancel`).set('Authorization', `Bearer ${winnerToken}`);
    expect(repeated.status).toBe(400);
  });
});
