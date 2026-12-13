# cue architecture and engineering decisions

This document explains the reasoning behind the repository structure and the places where correctness matters more than convenience.

## System and data flow

```mermaid
flowchart LR
  UI[React 19 + Vite SPA] -->|JSON request + optional Bearer JWT| HTTP[Express route]
  HTTP --> CORS[CORS + JSON middleware]
  CORS --> VALIDATE[Zod validation]
  VALIDATE --> AUTH[JWT authentication / ADMIN RBAC]
  AUTH --> DOMAIN[Route-level domain orchestration]
  DOMAIN --> TX[Prisma interactive transaction]
  TX --> PG[(PostgreSQL 16)]
  DOMAIN --> ERR[Central error boundary]
  ERR --> UI
```

The request lifecycle is deliberately visible in `backend/src/app.ts`: Express receives the request, middleware establishes the request boundary, Zod rejects malformed input, authentication and RBAC protect private operations, the domain operation coordinates the rule checks, and Prisma persists against PostgreSQL. `backend/src/validation.ts`, `backend/src/auth.ts`, and `backend/src/errors.ts` keep cross-cutting concerns from being duplicated across routes.

On the frontend, `frontend/src/api.ts` adds the stored bearer token and converts API error payloads into user-facing errors. `frontend/src/App.tsx` owns shared session, event, booking, and filter state; `frontend/src/components/` contains the user journeys and reusable presentation units.

## Key architectural decisions

### Inventory integrity over simplistic CRUD

Booking uses `prisma.$transaction` and a conditional update:

```text
UPDATE events
SET seats_available = seats_available - :tickets
WHERE id = :eventId AND seats_available >= :tickets
```

The transaction then creates the booking only when the conditional update affects a row. Two concurrent requests competing for the final seat cannot both succeed. `POST /api/events/:id/add-seats` also performs the increment and readback inside a transaction, while `POST /api/bookings/:id/cancel` atomically restores seats and changes status. This prevents inventory drift between the write and the response.

### Snapshot financial facts at booking time

`Booking.unitPriceAtBooking` and `Booking.totalPrice` are immutable historical facts. They are calculated from the event price inside the booking transaction and stored in the row. A later admin edit to `Event.ticketPrice` must not rewrite a receipt a user already owns.

### Keep domain failures separate from transport responses

Routes throw named business errors such as `PAST_EVENT`, `INSUFFICIENT_SEATS`, and `NOT_OWNER`. The central error handler maps them to HTTP status codes and stable messages. This keeps business tests focused on rules and keeps Supertest assertions focused on the API contract rather than implementation-specific response construction.

### Search has an explicit route boundary

`GET /api/events/search` is registered before any future parameterized event route would be introduced. It is currently handled as a dedicated search operation over upcoming events, with Zod-parsed name, venue, category, date, and price filters. This prevents the literal `search` segment from being mistaken for an event ID.

### Idempotency protects retry behavior

`POST /api/events/:id/book` accepts an optional `Idempotency-Key`. The key is scoped to the authenticated user and event through `Booking.idempotencyKey` and a composite unique index. A retry returns the original booking without decrementing inventory again. The unique constraint remains the final race-safe backstop if two identical retries arrive simultaneously.

### Small, intentional boundaries

- Prisma schema and migrations own persistence shape and database constraints.
- Validation owns input shape, not business side effects.
- Authentication owns token verification and role checks.
- Route orchestration owns the sequence of domain checks and transaction calls.
- UI components own interaction and visual state, while `api.ts` owns transport details.

This is a single deployable service rather than microservices because the kata domain is small and consistency between event inventory and bookings is the dominant concern. A larger service split would add coordination cost without improving the current boundary.

## Security and operational posture

- Passwords are hashed with bcryptjs and never returned from API responses.
- JWT secrets and database credentials are required through environment variables; `.env` files are ignored and only `.env.example` is tracked.
- `requireAuth` returns `401` for missing, malformed, expired, or invalid tokens. `requireAdmin` returns `403` when an authenticated user lacks the admin role.
- Zod validation runs before database writes, while Prisma uniqueness and check constraints provide database-level backstops.
- CORS is restricted to the configured `FRONTEND_ORIGIN` value(s).
- CI provisions PostgreSQL, deploys migrations, runs the database-backed integration suite, type checks, and production builds.

The application intentionally does not include a payment gateway, email verification, rate limiting, or production secret manager in this kata baseline.

## Failure modes and edge cases

| Case | Protection | Result |
| --- | --- | --- |
| Past-event booking | Transaction checks `eventDatetime <= now` | `400` |
| Past-event cancellation | Transaction checks event start time | `400` |
| Zero, negative, fractional, or malformed ticket count | `ticketsSchema` requires positive integer | `400` |
| Ticket count above inventory | Conditional seat update affects zero rows | `400`; no booking and no inventory change |
| Duplicate `eventCode` | Prisma `@unique`, route pre-check, and `P2002` handler | `409` |
| Duplicate idempotent retry | Composite user/event/key uniqueness plus lookup | Original booking, no second decrement |
| Double cancellation | Booking status guard | `400` |
| Missing/invalid JWT | `requireAuth` | `401` |
| Valid JWT without admin role | `requireAdmin` | `403` |
| Booking belongs to another user | Ownership check in cancellation transaction | `403` |
| Unknown event or booking | Explicit existence checks | `404` |
| Slow or failed event API | SPA loading and error states | Retry UI |
| No matching filters | SPA empty state | Reset/filter guidance |
| Sold-out or started event | Card/modal UI guards plus server rules | Booking action disabled |

## TDD and verification strategy

The test shape follows a Red-Green-Refactor progression:

1. Define the business rule and its observable API/UI contract.
2. Add a focused validation or component test for the failure/success boundary.
3. Implement the smallest route, transaction, or UI change.
4. Add PostgreSQL-backed Supertest coverage for persistence, ownership, concurrency, and rollback behavior.
5. Run `npm test`, `npm run lint`, and `npm run build` before delivery.

The database suite in `backend/src/integration.test.ts` is enabled with `RUN_DB_TESTS=true` and covers duplicate event codes, invalid and excessive bookings, past events, simultaneous final-seat contention, idempotent retries, seat additions, price locking, booking isolation, and cancellation restoration. `frontend/src/App.test.tsx` covers rendered events, event details, and API-backed filter requests.

## Where to look

- [backend/src/app.ts](../backend/src/app.ts) — routes, business sequencing, transactions, idempotency.
- [backend/src/validation.ts](../backend/src/validation.ts) — Zod request and query contracts.
- [backend/src/auth.ts](../backend/src/auth.ts) — bcrypt, JWT, and RBAC middleware.
- [backend/src/errors.ts](../backend/src/errors.ts) — transport mapping for domain and Prisma errors.
- [backend/prisma/schema.prisma](../backend/prisma/schema.prisma) — data model, uniqueness, and booking idempotency index.
- [frontend/src/App.tsx](../frontend/src/App.tsx) — SPA orchestration and session state.
- [frontend/src/components/BookingsView.tsx](../frontend/src/components/BookingsView.tsx) — booking history, cancellation, and pass download.
