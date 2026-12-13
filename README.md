# cue

cue is a full-stack event ticket booking application built with TypeScript, Express, React, Tailwind CSS, Prisma, and PostgreSQL.

## Features

- Public upcoming-event discovery
- User authentication with hashed passwords and JWTs
- Admin event management
- Event search and filters through the REST API
- Transaction-safe ticket booking
- User booking history and cancellation
- Responsive frontend states for loading, errors, empty results, and sold-out events
- Repeatable PostgreSQL seed data for local discovery and booking flows

## Local setup

1. Install Node.js 22, Docker Desktop, and PostgreSQL 16 (Docker is the easiest local option).
2. Start PostgreSQL with `docker compose up -d` or create a database named `event_ticket_booking` manually.
3. Copy `backend/.env.example` to `backend/.env` and set `DATABASE_URL`, `JWT_SECRET`, and `FRONTEND_ORIGIN`. Never commit the copied `.env` file.
4. Install dependencies with `npm install`, `npm install --prefix backend`, and `npm install --prefix frontend`.
5. Apply migrations and seed the catalog with `npm run demo:setup`. This creates `admin@example.com` with password `Admin123!` and 18 future events for local testing.
6. Start the API and SPA with `npm run dev`. The API runs on port 4000 and the frontend on port 5173.

For database integration tests, start PostgreSQL and run `$env:RUN_DB_TESTS="true"; npm --prefix backend test` in PowerShell, or `RUN_DB_TESTS=true npm --prefix backend test` in a POSIX shell. The CI workflow enables this suite automatically.

## API summary

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/events`
- `GET /api/events/search`
- `POST /api/events` — admin
- `PUT /api/events/:id` — admin
- `DELETE /api/events/:id` — admin
- `POST /api/events/:id/add-seats` — admin
- `POST /api/events/:id/book` — authenticated user
- `GET /api/bookings/me` — authenticated user
- `POST /api/bookings/:id/cancel` — booking owner

## Verification

```text
npm test
npm run lint
npm run build
```

## Architecture

The React/Vite SPA in `frontend/` calls the Express REST API in `backend/`. Express validates request bodies and query parameters with Zod, authenticates users with bcrypt-backed passwords and JWTs, and uses Prisma transactions against PostgreSQL for inventory-safe booking and cancellation. Prisma migrations and seed data live under `backend/prisma/`; CI runs lint, unit tests, PostgreSQL integration tests, and the production build.

## Screenshots

Project screenshots belong in [docs/screenshots](docs/screenshots). The folder contains the capture checklist and naming convention so final captures remain focused UI views rather than raw browser dumps.

## My AI Usage

Codex was used as an implementation and review assistant. It helped inspect the repository, identify missing API and UI wiring, propose validation and transaction edge cases, improve the cue visual system, implement React components and Prisma migrations, draft tests, and review repository hygiene. All changes were reviewed against the source, compiled, linted, and tested by the project owner; AI output was not treated as a substitute for product or security decisions. The raw assessment conversation record is preserved in `prompts/` where an export was available. No credentials or environment secrets are stored in the repository.

## Test report

`npm test` runs backend Vitest/Supertest tests and frontend Vitest/React Testing Library tests. `npm run lint` runs TypeScript checks, and `npm run build` creates the Vite production bundle and backend build. PostgreSQL integration tests are enabled with `RUN_DB_TESTS=true`; CI provisions PostgreSQL and runs the full suite.

## Known limitations

- Production deployment, rate limiting, email confirmation, and payment processing are outside this local kata baseline.
