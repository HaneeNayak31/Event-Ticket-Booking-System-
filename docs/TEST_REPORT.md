# Test Report

## Verification recorded

### Local run on 2026-12-13

```text
npm test
backend: 2 test files passed, 1 skipped; 7 tests passed, 8 skipped
frontend: 1 test file passed; 4 tests passed

npm run lint
backend and frontend TypeScript checks passed

npm run build
backend TypeScript build passed
frontend Vite production build passed
```

The eight PostgreSQL integration tests are gated by `RUN_DB_TESTS=true`. In this audit, the repository Docker container was healthy and reported PostgreSQL as accepting connections, but the Windows host could not reach `localhost:5432` because another local PostgreSQL listener owns the host connection. The integration suite therefore failed at database initialization locally; no local database pass is claimed.

### GitHub Actions run

The post-fix CI run [49090134985](https://github.com/HaneeNayak31/Event-Ticket-Booking-System-/actions/runs/49090134985) completed successfully. Its job steps all passed: PostgreSQL service startup, Prisma generation, migration deployment, lint, `npm test` with `RUN_DB_TESTS=true`, and production build.

## What the tests verify

| Suite | Scope |
| --- | --- |
| Backend validation | Positive integer tickets, invalid quantities, search filters, and invalid ranges |
| Backend Supertest | Health, authentication boundaries, and admin authorization |
| PostgreSQL integration | Registration/login, duplicate event codes, past events, overbooking, concurrent final-seat contention, idempotent retries, seat additions, price locking, booking isolation, and cancellation restoration |
| React Testing Library | Event rendering, event detail modal, search/category API requests, and UI cleanup |
| TypeScript/build | Backend and frontend type safety plus Vite production output |

No coverage percentage or live deployment result is claimed.
