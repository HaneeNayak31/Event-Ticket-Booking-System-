# Security Review

## Implemented controls

- Passwords are hashed with bcrypt before storage.
- Password hashes are excluded from authentication responses.
- JWTs are signed with an environment-provided secret and have an expiration.
- Protected routes require a bearer token.
- Admin permissions are checked on the server, independently of frontend visibility.
- Request bodies are validated with Zod.
- Unique email and event-code constraints are enforced by PostgreSQL.
- Booking inventory changes use an atomic conditional update inside a transaction.
- Cancellation inventory restoration and status changes share one transaction.
- Prisma parameterizes database queries.
- Secrets are read from environment variables and `.env` is ignored.

## Known limitations

- Rate limiting, refresh-token rotation, email verification, payment processing, and audit logging are not included.
- Production deployment still needs managed secret configuration, HTTPS, database backups, and operational monitoring.
- Database-backed security and concurrency tests run in CI with PostgreSQL; local execution requires PostgreSQL to be running and `RUN_DB_TESTS=true`.
