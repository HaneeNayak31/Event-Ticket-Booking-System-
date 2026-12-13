import { describe, expect, it } from 'vitest';
import { createEventCode } from './event-code.js';
import { eventSearchSchema, ticketsSchema } from './validation.js';

describe('ticket validation', () => {
  it('accepts a positive integer', () => expect(ticketsSchema.parse({ tickets: 2 })).toEqual({ tickets: 2 }));
  it('rejects zero, negative, and fractional quantities', () => {
    for (const tickets of [0, -1, 1.5]) expect(() => ticketsSchema.parse({ tickets })).toThrow();
  });

  it('parses combined event search filters', () => {
    const parsed = eventSearchSchema.parse({ name: 'Future', category: 'Technology', minPrice: '49900', maxPrice: '249900', from: '2026-12-01T00:00:00.000Z', to: '2026-12-31T23:59:59.000Z' });
    expect(parsed.name).toBe('Future');
    expect(parsed.minPrice).toBe(49900);
    expect(parsed.from).toBeInstanceOf(Date);
  });

  it('rejects inverted event search ranges', () => {
    expect(() => eventSearchSchema.parse({ from: '2026-12-20', to: '2026-12-01' })).toThrow();
    expect(() => eventSearchSchema.parse({ minPrice: '50000', maxPrice: '49900' })).toThrow();
  });
});

describe('event code generation', () => {
  it('generates a category-based unique-looking code without client input', () => {
    const code = createEventCode('Art & Exhibitions');
    expect(code).toMatch(/^CUE-ARTEXHIBITIO-[A-F0-9]{12}$/);
    expect(createEventCode('Art & Exhibitions')).not.toBe(code);
  });
});
