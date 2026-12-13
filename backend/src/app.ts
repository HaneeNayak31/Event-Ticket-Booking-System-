import 'express-async-errors';
import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { prisma } from './prisma.js';
import { createToken, hashPassword, requireAdmin, requireAuth, verifyPassword } from './auth.js';
import { eventSchema, eventSearchSchema, eventUpdateSchema, loginSchema, registerSchema, seatsSchema, ticketsSchema } from './validation.js';
import { errorHandler } from './errors.js';
import type { AuthenticatedRequest } from './types.js';
import { BookingStatus } from '@prisma/client';

export const app = express();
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
  const normalizedPrice = (value: number) => value > 0 && value < 10_000 ? value * 100 : value;
  return res.json(events.filter((event) => {
    const eventTime = event.eventDatetime.getTime();
    const price = normalizedPrice(event.ticketPrice);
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
  if (await prisma.event.findUnique({ where: { eventCode: input.eventCode }, select: { id: true } })) throw new Error('DUPLICATE_EVENT_CODE');
  return res.status(201).json(await prisma.event.create({ data: input }));
});
app.put('/api/events/:id', requireAuth, requireAdmin, async (req, res) => {
  const existing = await prisma.event.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ error: 'Event not found' });
  const input = eventUpdateSchema.parse(req.body);
  if (input.eventCode && await prisma.event.findFirst({ where: { eventCode: input.eventCode, id: { not: req.params.id } }, select: { id: true } })) throw new Error('DUPLICATE_EVENT_CODE');
  return res.json(await prisma.event.update({ where: { id: req.params.id }, data: input }));
});
app.delete('/api/events/:id', requireAuth, requireAdmin, async (req, res) => {
  const existing = await prisma.event.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ error: 'Event not found' });
  await prisma.event.delete({ where: { id: req.params.id } }); return res.status(204).send();
});
app.post('/api/events/:id/add-seats', requireAuth, requireAdmin, async (req, res) => {
  const input = seatsSchema.parse(req.body);
  const result = await prisma.event.updateMany({ where: { id: req.params.id }, data: { seatsAvailable: { increment: input.seats } } });
  if (!result.count) return res.status(404).json({ error: 'Event not found' });
  return res.json(await prisma.event.findUniqueOrThrow({ where: { id: req.params.id } }));
});

app.post('/api/events/:id/book', requireAuth, async (req: AuthenticatedRequest, res) => {
  const input = ticketsSchema.parse(req.body);
  const booking = await prisma.$transaction(async (tx) => {
    const event = await tx.event.findUnique({ where: { id: String(req.params.id) } });
    if (!event) { const error = new Error('EVENT_NOT_FOUND'); throw error; }
    if (event.eventDatetime <= new Date()) { const error = new Error('PAST_EVENT'); throw error; }
    const updated = await tx.event.updateMany({ where: { id: event.id, seatsAvailable: { gte: input.tickets } }, data: { seatsAvailable: { decrement: input.tickets } } });
    if (!updated.count) { const error = new Error('INSUFFICIENT_SEATS'); throw error; }
    return tx.booking.create({ data: { userId: req.user!.id, eventId: event.id, tickets: input.tickets, unitPriceAtBooking: event.ticketPrice, totalPrice: event.ticketPrice * input.tickets }, include: { event: true } });
  });
  return res.status(201).json(booking);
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
