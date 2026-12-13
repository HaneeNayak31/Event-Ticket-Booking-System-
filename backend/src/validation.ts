import { z } from 'zod';

const optionalTrimmedString = z.preprocess((value) => value === '' ? undefined : value, z.string().trim().optional());
const optionalNumber = z.preprocess((value) => value === '' || value === undefined ? undefined : value, z.coerce.number().int().nonnegative().optional());
const optionalDate = z.preprocess((value) => value === '' || value === undefined ? undefined : value, z.coerce.date().optional());
const optionalUrl = z.preprocess((value) => value === '' || value === undefined ? undefined : value, z.string().trim().url().max(2000).optional());

export const registerSchema = z.object({ name: z.string().trim().min(2).max(100), email: z.string().trim().email(), password: z.string().min(8).max(100) });
export const loginSchema = z.object({ email: z.string().trim().email(), password: z.string().min(1) });
export const eventSchema = z.object({ eventCode: z.string().trim().min(1).max(40), name: z.string().trim().min(1).max(160), venue: z.string().trim().min(1).max(160), category: z.string().trim().min(1).max(80), description: z.string().trim().max(1000).default(''), imageUrl: optionalUrl, eventDatetime: z.coerce.date(), ticketPrice: z.number().int().nonnegative(), seatsAvailable: z.number().int().nonnegative() });
export const eventUpdateSchema = eventSchema.partial();
export const ticketsSchema = z.object({ tickets: z.number().int().min(1), tier: z.enum(['general', 'front-row', 'vip']).optional() });
export const seatsSchema = z.object({ seats: z.number().int().min(1) });
export const eventSearchSchema = z.object({
  name: optionalTrimmedString,
  venue: optionalTrimmedString,
  category: optionalTrimmedString,
  from: optionalDate,
  to: optionalDate,
  minPrice: optionalNumber,
  maxPrice: optionalNumber,
}).superRefine((value, context) => {
  if (value.from && value.to && value.from > value.to) context.addIssue({ code: z.ZodIssueCode.custom, path: ['to'], message: 'End date must be on or after start date' });
  if (value.minPrice !== undefined && value.maxPrice !== undefined && value.minPrice > value.maxPrice) context.addIssue({ code: z.ZodIssueCode.custom, path: ['maxPrice'], message: 'Maximum price must be greater than or equal to minimum price' });
});
export const jwtUserSchema = z.object({ id: z.string().min(1), email: z.string().email(), role: z.enum(['USER', 'ADMIN']) });

export function parseQueryNumber(value: unknown) { if (value === undefined) return undefined; const parsed = Number(value); return Number.isFinite(parsed) ? parsed : NaN; }
