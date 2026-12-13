# cue — Full-Stack Event Ticket Booking System

cue is a full-stack event discovery and ticket-booking SPA. Users can discover upcoming experiences, search and filter the catalog, authenticate, book available seats, review bookings, and cancel eligible reservations. Admins can publish events, manage inventory, and update or remove listings.

## Live product

**Application:** [cue Event Discovery](https://event-ticket-booking-system-rosy-three.vercel.app)<br>
**API health:** [Render API `/health`](https://event-ticket-booking-system-z8n7.onrender.com/health)

### Demo access

These are non-production demonstration accounts for reviewers. Do not reuse them for real data.

| Role | Email | Password | What it demonstrates |
| --- | --- | --- | --- |
| User | `test@gmail.com` | `test@1234` | Browse, search, book, view bookings, download a pass, and cancel eligible bookings |
| Admin | `admin@example.com` | `Admin123!` | Publish, edit, delete, add seats, and attach a banner image URL to events |

Guests can browse and filter events without signing in. Authentication is required only for booking and booking history. Event publishing and inventory management are restricted to administrators at both the UI and API layers.

### Render deployment

The repository includes [`render.yaml`](render.yaml), which provisions a Render PostgreSQL database and a Node web service for the API. Deploy it as a Blueprint, then set the `FRONTEND_ORIGIN` environment variable on `cue-api` to the deployed frontend URL. Do not use the local development value `localhost:5432` in Render: the production `DATABASE_URL` must be the connection string supplied by the Render PostgreSQL resource.

The API service uses `backend/` as its root directory and runs:

```text
npm ci && npm run db:generate && npm run db:deploy && npm run build
npm start
```

The `/health` endpoint is configured as the Render health check. Database migrations run during deployment; the seed script is intentionally not run automatically in production.

## Stack

| Area | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, Lucide React |
| Backend | Node.js, Express, TypeScript |
| Data | PostgreSQL 16, Prisma ORM, SQL migrations |
| Security | JWT, bcryptjs password hashing, Zod validation, role-based access control |
| Testing | Vitest, Supertest, React Testing Library, Testing Library user-event |
| Tooling | Docker Compose, GitHub Actions CI |
| Images | Unsplash-hosted URLs with broken-image fallback UI |

## Contents

- [Architecture](#architecture)
- [Architecture decision record](docs/architecture.md)
- [Engineering highlights](#engineering-highlights)
- [Application capabilities](#application-capabilities)
- [REST API](#rest-api)
- [Local setup](#local-setup)
- [Application screenshots](#application-screenshots)
- [Test report](#test-report)
- [Repository map](#repository-map)
- [My AI Usage](#my-ai-usage)
- [Known limitations](#known-limitations)

## Architecture

```mermaid
flowchart LR
  U[Browser] --> SPA[React 19 SPA\nVite + Tailwind + Lucide]
  SPA -->|JSON + Bearer JWT| API[Express REST API]
  API --> Z[Zod validation]
  Z --> AUTH[JWT verification + ADMIN RBAC]
  AUTH --> P[Prisma Client]
  P --> DB[(PostgreSQL)]
  P -. interactive transactions .-> DB
```

Typical booking flow:

```text
EventDetailModal -> POST /api/events/:id/book
  -> requireAuth + ticketsSchema
  -> Prisma interactive transaction
       read event and reject missing/past events
       conditional seat decrement where seatsAvailable >= tickets
       create CONFIRMED booking with locked prices
  -> return booking + nested event
  -> refresh event catalog and My Bookings state
```

The frontend is a state-driven SPA. `frontend/src/App.tsx` owns cross-view session, event, filter, booking, and toast state; focused components own presentation and local form behavior.

## Engineering highlights

### Atomic seat integrity

`POST /api/events/:id/book` uses `prisma.$transaction` in `backend/src/app.ts`. The seat decrement is a conditional `updateMany` requiring `seatsAvailable >= tickets`, so concurrent requests cannot take the same final seats. Cancellation uses another transaction to mark the booking `CANCELLED` and restore inventory together.

### Historical price locking

`Booking` stores both `unitPriceAtBooking` and `totalPrice`. The booking transaction calculates `event.ticketPrice * tickets` and persists those values, so later event price edits do not change historical receipts.

### Strict business rules and error contracts

- `Event.eventCode` is `@unique` in `backend/prisma/schema.prisma`.
- Create/update routes pre-check duplicate codes, while `backend/src/errors.ts` maps Prisma `P2002` conflicts to `409`.
- Zod rejects non-integer, zero, negative, and malformed ticket counts.
- Booking and cancellation reject events whose `eventDatetime` has started.
- Cancellation verifies ownership and prevents repeat cancellation.
- API errors use consistent `400`, `401`, `403`, `404`, and `409` responses.

### Clean-code and TDD shape

The repository separates API composition (`backend/src/app.ts`), authentication (`backend/src/auth.ts`), validation (`backend/src/validation.ts`), error translation (`backend/src/errors.ts`), Prisma access (`backend/src/prisma.ts`), and UI components under `frontend/src/components/`. Tests cover pure validation, API security boundaries, database-backed business rules, and rendered UI behavior. The development loop is rule-first: define a business rule, cover success and failure cases, implement the smallest change, then run type checks and the production build.

## Application capabilities

- Public upcoming-event catalog with hero carousel, event cards, responsive layout, hosted banner imagery, loading/error/empty states, and broken-image fallback.
- Search by name and venue, category filters, city context, date range, price ceiling, and sort order.
- Registration, login, logout, local JWT session persistence, authenticated booking, and admin-only controls.
- Booking quantity controls constrained by available inventory; sold-out and started events cannot be booked.
- My Bookings view with locked total price, ticket count, booking timestamp, status, and eligible cancellation.
- Admin event creation/edit/delete, unique event-code management, hosted banner image URLs, and atomic seat additions.
- Human-readable `CUE-XXXXXX` booking references, optional booking idempotency keys, and downloadable text passes.

## REST API

All routes are mounted under `/api`. Protected routes use `Authorization: Bearer <token>`.

| Method and path | Access | Body/query | Behavior and validation |
| --- | --- | --- | --- |
| `POST /api/auth/register` | Public | `{ name, email, password }` | Name 2–100 chars, valid email, password 8–100 chars; bcrypt hash; returns `201` user and JWT. |
| `POST /api/auth/login` | Public | `{ email, password }` | Verifies bcrypt password; invalid credentials return `401`. |
| `GET /api/events` | Public | None | Returns future events ordered by `eventDatetime ASC`. |
| `GET /api/events/search` | Public | `name`, `venue`, `category`, `from`, `to`, `minPrice`, `maxPrice` | Validates query values and range order, then searches future events. Prices are integer paise. |
| `POST /api/events` | Admin JWT | `eventCode`, `name`, `venue`, `category`, `description`, optional `imageUrl`, `eventDatetime`, `ticketPrice`, `seatsAvailable` | Creates an event; duplicate `eventCode` returns `409`. `imageUrl` must be a valid public URL. |
| `PUT /api/events/:id` | Admin JWT | Partial event body, including optional `imageUrl` | Updates an event; missing event is `404`; duplicate code is `409`. |
| `DELETE /api/events/:id` | Admin JWT | None | Deletes an event; missing event is `404`. |
| `POST /api/events/:id/add-seats` | Admin JWT | `{ seats }` | Requires a positive whole number and atomically increments inventory. |
| `POST /api/events/:id/book` | User JWT | `{ tickets }` + optional `Idempotency-Key` header | Requires a positive integer, future event, and sufficient seats; creates a `CONFIRMED` booking transactionally. Replays return the original booking. |
| `GET /api/bookings/me` | User JWT | None | Returns only the current user’s bookings, newest first, including event details and `bookingRef`. |
| `POST /api/bookings/:id/cancel` | Booking owner JWT | None | Rejects non-owner, already-cancelled, or started-event cancellation; otherwise restores seats transactionally. |

Event prices are stored as integer paise. For example, ₹1,499 is sent as `149900`.

## Local setup

### Docker Compose quick start

Docker Compose provisions PostgreSQL only; Node runs locally.

```powershell
docker compose up -d
Copy-Item backend/.env.example backend/.env
```

Edit `backend/.env` before sharing or deploying it. Then install, migrate, seed, and run:

```powershell
npm install
npm install --prefix backend
npm install --prefix frontend
npm run demo:setup
npm run dev
```

The API is available at `http://localhost:4000`, the Vite SPA at `http://localhost:5173`, and the health check at `http://localhost:4000/health`.

### Manual PostgreSQL setup

1. Install Node.js 22 and PostgreSQL 16.
2. Create a database named `event_ticket_booking`.
3. Copy `backend/.env.example` to `backend/.env` and configure:

   ```env
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/event_ticket_booking?schema=public"
   JWT_SECRET="replace-with-a-long-random-secret"
   JWT_EXPIRES_IN="1h"
   PORT=4000
   FRONTEND_ORIGIN="http://localhost:5173"
   ```

4. Install dependencies using the commands above.
5. Run `npm run demo:setup`. This runs Prisma generate, deploys migrations, and seeds 18 future events.
6. Run `npm run dev`, or start services separately:

   ```powershell
   npm --prefix backend run dev
   npm --prefix frontend run dev
   ```

The seed creates `admin@example.com` with password `Admin123!`. No regular user is seeded; register one through the SPA or `POST /api/auth/register`.

### Exact root scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Runs database setup, backend watch mode, and frontend Vite concurrently. |
| `npm run demo:setup` | Generates Prisma Client, deploys migrations, and runs the seed. |
| `npm test` | Runs backend then frontend Vitest suites. |
| `npm run lint` | Runs backend and frontend TypeScript checks. |
| `npm run build` | Builds backend TypeScript and the frontend Vite bundle. |

The detailed engineering rationale is in [`docs/architecture.md`](docs/architecture.md).

## Reviewer walkthrough

1. Open the live application as a guest. Browse the hero carousel, category filters, date range, price filter, city context, and event search.
2. Sign in with the demo user account. Open an event, choose a ticket quantity, and confirm a booking. Inventory is decremented transactionally and the booking receives a `CUE-XXXXXX` reference.
3. Open **My Bookings** to review the locked total, timestamp, status, downloadable pass, and cancellation rules.
4. Sign out and sign in with the admin account. Open **Admin Dashboard** to publish an event with a unique code, rupee price, schedule, seats, description, and optional hosted banner image URL. Edit the event, add seats, or delete it.
5. Refresh the public catalog. The event is read from PostgreSQL through the Express API; the SPA does not rely on a hardcoded event list.

The application uses hosted image URLs rather than binary uploads. That keeps the API stateless and works cleanly with Unsplash or an object-storage URL. A file-upload workflow would require an additional storage provider and is not necessary for the current product contract.

For an optional frontend API override, create an untracked `frontend/.env` containing `VITE_API_URL=http://localhost:4000/api`. The frontend defaults to that URL when the variable is absent.

## Application Screenshots

The deployed seeded application is captured below. These views cover discovery, filtering, booking, member history, and administrator event management:

![cue home discovery](docs/screenshots/01-home-discovery.png)

*Live deployed discovery view with hero carousel, unified search capsule, and seeded upcoming events.*

![cue search and filters](docs/screenshots/02-search-and-filters.png)

*Filtered catalog view with category and price controls.*

![cue booking modal](docs/screenshots/03-booking-modal.png)

*Booking flow with ticket quantity, total calculation, and confirmation action.*

![cue my bookings](docs/screenshots/04-my-bookings.png)

*Authenticated member view showing confirmed bookings, passes, and cancellation controls.*

![cue admin dashboard](docs/screenshots/05-admin-dashboard.png)

*Administrator view for publishing events and managing event inventory.*

- Home hero and unified search.
- Event catalog, filters, and sorting.
- Ticket booking modal and confirmation state.
- My Bookings and cancellation flow.
- Admin event and seat management.

All captures are from the deployed application. Browser credentials, browser chrome, build output, and temporary screenshots are intentionally excluded.

## Test report

This is the real local `npm test` output from this repository on 2026-12-13:

```text
backend
  Test Files  2 passed | 1 skipped (3)
  Tests       7 passed | 8 skipped (15)

frontend
  Test Files  1 passed (1)
  Tests       4 passed (4)
```

The backend integration file is gated by `RUN_DB_TESTS=true`. The repository Docker container is healthy, but this Windows host has a separate PostgreSQL listener on `localhost:5432`, preventing the host test process from reaching the container. GitHub Actions provisions PostgreSQL independently and enables the full suite.

Coverage highlights:

- Backend validation tests cover positive integer tickets, invalid quantities, combined search filters, and inverted date/price ranges.
- Supertest security tests cover health, unauthenticated booking history, and unauthenticated admin event creation.
- PostgreSQL integration tests cover registration/login, admin authorization, duplicate event codes, invalid and excessive ticket counts, past-event rejection, concurrent final-seat contention, seat additions, price locking, booking isolation, and cancellation restoration.
- React Testing Library tests cover initial event rendering, opening an event detail modal, API-backed search/category filter requests, and cleanup between UI tests.

Run the complete database-backed suite with:

```powershell
docker compose up -d
npm run demo:setup
$env:RUN_DB_TESTS="true"
npm test
```

CI additionally runs `npm run lint` and `npm run build` after Prisma generation and migration deployment. The workflow is [`.github/workflows/ci.yml`](.github/workflows/ci.yml).

The verification commands completed locally with these statuses:

| Check | Result | Evidence |
| --- | --- | --- |
| `npm test` | PASS (non-DB) | Backend: 7 passed, 8 PostgreSQL tests skipped by default; frontend: 4 passed. The explicit DB run is environment-blocked locally and passes in CI. |
| `npm run lint` | PASS | Backend and frontend `tsc --noEmit` completed successfully. |
| `npm run build` | PASS | Backend TypeScript compilation and Vite production build completed successfully. |

## Repository map

```text
backend/
  prisma/schema.prisma       Prisma models and PostgreSQL datasource
  prisma/migrations/         Versioned database migrations
  prisma/seed.ts             Admin account and 18-event catalog seed
  src/app.ts                 Express routes and transaction boundaries
  src/auth.ts                bcrypt, JWT, authentication, and RBAC
  src/validation.ts          Zod request/query schemas
  src/*.test.ts              Unit, Supertest, and integration tests
frontend/
  src/App.tsx                SPA state and view orchestration
  src/components/            Auth, discovery, booking, admin, and shared UI
  src/api.ts                 Authenticated fetch wrapper
  src/App.test.tsx           React Testing Library tests
docs/                        Architecture, API, database, testing, and screenshot documentation
prompts/                     Available raw AI-session record guidance
.github/workflows/ci.yml     PostgreSQL-backed GitHub Actions pipeline
docker-compose.yml           Local PostgreSQL service
```

## My AI Usage

### Tools used

- Gemini was used for product and visual-design critique, benchmarking the experience against Eventbrite, Ticketmaster, BookMyShow, DICE, Luma, and Resident Advisor; shaping the `cue` identity; and planning requirement audits and submission completeness.
- OpenAI Codex was used as the coding and repository-review assistant in this workspace.

### How they were used

Gemini helped critique the product direction, color and typography system, responsive composition, and README/submission structure. Codex helped inspect the React, Express, Prisma, Zod, test, CI, and documentation structure; identify missing end-to-end wiring; scaffold TypeScript/Express/Prisma routes and migrations; implement responsive Tailwind components; draft Vitest, Supertest, and React Testing Library cases; expand validation; and diagnose the GitHub Actions Prisma path failure.

### Reflection and verification

AI accelerated repetitive scaffolding, UI polish, documentation structure, and creation of a broad business-rule test matrix. Human review remained necessary for the important decisions: verifying the conditional Prisma seat decrement prevents overbooking, ensuring cancellation restores inventory atomically, checking historical price locking, correcting date/search alignment issues, reviewing pricing units, and confirming admin boundaries. Changes were followed by TypeScript checks, tests, or a production build where applicable. Git delivery was kept explicit with a clean tracked-file set, descriptive commits, and `Co-authored-by` trailers.

The repository’s `prompts/` directory is reserved for raw, unedited AI-session exports. Only the repository guidance file is present because no supported raw export was available in this workspace; no credentials, personal secrets, or local environment files were added. Human review enforced SOLID boundaries, atomic database transactions, realistic pricing and UX polish, TDD commit discipline with `Co-authored-by` trailers, and repository hygiene.

## Known limitations

- Rate limiting, email confirmation, payment gateway, and external ticket scanning are planned production extensions.
- Local test execution without PostgreSQL skips the database integration suite; CI runs it with a PostgreSQL service.
- The public discovery, filtering, booking, member bookings, and admin screenshots are included in `docs/screenshots/`.
