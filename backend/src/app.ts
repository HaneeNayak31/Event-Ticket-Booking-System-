import 'express-async-errors';
import express from 'express';
import cors from 'cors';
import { randomBytes } from 'node:crypto';
import { BookingStatus, Prisma } from '@prisma/client';
import { config } from './config.js';
import { prisma } from './prisma.js';
import { createToken, hashPassword, requireAdmin, requireAuth, verifyPassword } from './auth.js';
import { eventSchema, eventSearchSchema, eventUpdateSchema, loginSchema, registerSchema, seatsSchema, ticketsSchema } from './validation.js';
import { errorHandler } from './errors.js';
import { createEventCode } from './event-code.js';
import type { AuthenticatedRequest } from './types.js';

export const app = express();
const bookingReferenceAlphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
function createBookingRef() {
  return `CUE-${Array.from(randomBytes(6), (byte) => bookingReferenceAlphabet[byte % bookingReferenceAlphabet.length]).join('')}`;
}
const allowedOrigins = config.FRONTEND_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean);
app.use(cors({ origin: allowedOrigins.length === 1 ? allowedOrigins[0] : allowedOrigins }));
app.use(express.json());

app.get('/health', (_req, res) => res.json({ status: 'ok' }));

app.post('/api/auth/register', async (req, res) => {
  const input = registerSchema.parse(req.body);
  const email = input.email.toLowerCase();
  const passwordHash = await hashPassword(input.password);
  const user = await prisma.user.create({ data: { name: input.name, email, passwordHash }, select: { id: true, name: true, email: true, role: true } });
  return res.status(201).json({ user, token: createToken(user) });
});

app.post('/api/auth/login', async (req, res) => {
  const input = loginSchema.parse(req.body);
  const user = await prisma.user.findUnique({ where: { email: input.email.toLowerCase() } });
  if (!user || !(await verifyPassword(input.password, user.passwordHash))) return res.status(401).json({ error: 'Invalid email or password' });
  const safeUser = { id: user.id, name: user.name, email: user.email, role: user.role };
  return res.json({ user: safeUser, token: createToken(safeUser) });
});

app.get('/api/events', async (_req, res) => res.json(await prisma.event.findMany({ where: { eventDatetime: { gt: new Date() } }, orderBy: { eventDatetime: 'asc' } })));

app.get('/api/events/search', async (req, res) => {
  const query = eventSearchSchema.parse(req.query);
  const events = await prisma.event.findMany({ where: { eventDatetime: { gt: new Date() } }, orderBy: { eventDatetime: 'asc' } });
  return res.json(events.filter((event) => {
    const eventTime = event.eventDatetime.getTime();
    const price = event.ticketPrice;
    return (!query.name || event.name.toLowerCase().includes(query.name.toLowerCase()))
      && (!query.venue || event.venue.toLowerCase().includes(query.venue.toLowerCase()))
      && (!query.category || event.category.toLowerCase() === query.category.toLowerCase())
      && (!query.from || eventTime >= query.from.getTime())
      && (!query.to || eventTime <= query.to.getTime())
      && (query.minPrice === undefined || price >= query.minPrice)
      && (query.maxPrice === undefined || price <= query.maxPrice);
  }));
});

app.post('/api/events', requireAuth, requireAdmin, async (req, res) => {
  const input = eventSchema.parse(req.body);
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      const event = await prisma.event.create({ data: { ...input, eventCode: createEventCode(input.category) } });
      return res.status(201).json(event);
    } catch (error) {
      if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== 'P2002') throw error;
      if (attempt === 4) throw new Error('EVENT_CODE_GENERATION_FAILED');
    }
  }
  throw new Error('EVENT_CODE_GENERATION_FAILED');
});
app.put('/api/events/:id', requireAuth, requireAdmin, async (req, res) => {
  const existing = await prisma.event.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ error: 'Event not found' });
  const input = eventUpdateSchema.parse(req.body);
  return res.json(await prisma.event.update({ where: { id: req.params.id }, data: input }));
});
app.delete('/api/events/:id', requireAuth, requireAdmin, async (req, res) => {
  const existing = await prisma.event.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ error: 'Event not found' });
  await prisma.event.delete({ where: { id: req.params.id } }); return res.status(204).send();
});
app.post('/api/events/:id/add-seats', requireAuth, requireAdmin, async (req, res) => {
  const input = seatsSchema.parse(req.body);
  return res.json(await prisma.$transaction(async (tx) => {
    const result = await tx.event.updateMany({ where: { id: req.params.id }, data: { seatsAvailable: { increment: input.seats } } });
    if (!result.count) throw new Error('EVENT_NOT_FOUND');
    return tx.event.findUniqueOrThrow({ where: { id: req.params.id } });
  }));
});

app.post('/api/events/:id/book', requireAuth, async (req: AuthenticatedRequest, res) => {
  const input = ticketsSchema.parse(req.body);
  const idempotencyKey = req.header('Idempotency-Key')?.trim() || undefined;
  if (idempotencyKey && (idempotencyKey.length > 100 || !/^[A-Za-z0-9._:-]+$/.test(idempotencyKey))) return res.status(400).json({ error: 'Idempotency-Key must be 1–100 safe characters' });
  let replayed = false;
  try {
    const booking = await prisma.$transaction(async (tx) => {
      if (idempotencyKey) {
        const existing = await tx.booking.findFirst({ where: { userId: req.user!.id, eventId: String(req.params.id), idempotencyKey }, include: { event: true } });
        if (existing) { replayed = true; return existing; }
      }
      const event = await tx.event.findUnique({ where: { id: String(req.params.id) } });
      if (!event) throw new Error('EVENT_NOT_FOUND');
      if (event.eventDatetime <= new Date()) throw new Error('PAST_EVENT');
      const updated = await tx.event.updateMany({ where: { id: event.id, seatsAvailable: { gte: input.tickets } }, data: { seatsAvailable: { decrement: input.tickets } } });
      if (!updated.count) throw new Error('INSUFFICIENT_SEATS');
      return tx.booking.create({ data: { bookingRef: createBookingRef(), idempotencyKey, userId: req.user!.id, eventId: event.id, tickets: input.tickets, unitPriceAtBooking: event.ticketPrice, totalPrice: event.ticketPrice * input.tickets }, include: { event: true } });
    });
    return res.status(replayed ? 200 : 201).json(booking);
  } catch (error) {
    if (idempotencyKey && error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      const existing = await prisma.booking.findFirst({ where: { userId: req.user!.id, eventId: String(req.params.id), idempotencyKey }, include: { event: true } });
      if (existing) return res.status(200).json(existing);
    }
    throw error;
  }
});

app.get('/api/bookings/me', requireAuth, async (req: AuthenticatedRequest, res) => res.json(await prisma.booking.findMany({ where: { userId: req.user!.id }, include: { event: true }, orderBy: { bookingDatetime: 'desc' } })));

app.post('/api/bookings/:id/cancel', requireAuth, async (req: AuthenticatedRequest, res) => {
  const booking = await prisma.$transaction(async (tx) => {
    const current = await tx.booking.findUnique({ where: { id: String(req.params.id) }, include: { event: true } });
    if (!current) throw new Error('BOOKING_NOT_FOUND');
    if (current.userId !== req.user!.id) throw new Error('NOT_OWNER');
    if (current.status === BookingStatus.CANCELLED) throw new Error('ALREADY_CANCELLED');
    if (current.event.eventDatetime <= new Date()) throw new Error('PAST_EVENT');
    await tx.event.update({ where: { id: current.eventId }, data: { seatsAvailable: { increment: current.tickets } } });
    return tx.booking.update({ where: { id: current.id }, data: { status: BookingStatus.CANCELLED }, include: { event: true } });
  });
  return res.json(booking);
});

app.use(errorHandler);
