import type { ErrorRequestHandler } from 'express';
import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) return res.status(400).json({ error: 'Validation failed', details: error.flatten().fieldErrors });
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
    const target = Array.isArray(error.meta?.target) ? error.meta.target.join(',') : String(error.meta?.target ?? '');
    return res.status(409).json({ error: target.includes('event_code') ? 'Event code already exists' : 'A record with that unique value already exists' });
  }
  const businessErrors: Record<string, [number, string]> = {
    EVENT_NOT_FOUND: [404, 'Event not found'],
    DUPLICATE_EVENT_CODE: [409, 'Event code already exists'],
    PAST_EVENT: [400, 'This event has already started'],
    INSUFFICIENT_SEATS: [400, 'Not enough seats available'],
    BOOKING_NOT_FOUND: [404, 'Booking not found'],
    NOT_OWNER: [403, 'You can only manage your own bookings'],
    ALREADY_CANCELLED: [400, 'Booking is already cancelled'],
  };
  const mapped = businessErrors[error instanceof Error ? error.message : ''];
  if (mapped) return res.status(mapped[0]).json({ error: mapped[1] });
  console.error(error);
  return res.status(500).json({ error: 'Internal server error' });
};
