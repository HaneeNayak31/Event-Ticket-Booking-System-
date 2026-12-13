process.env.DATABASE_URL ??= 'postgresql://postgres:postgres@localhost:5432/event_ticket_booking?schema=public';
process.env.JWT_SECRET ??= 'test-secret-that-is-long-enough';
process.env.JWT_EXPIRES_IN ??= '1h';
process.env.FRONTEND_ORIGIN ??= 'http://localhost:5173';
