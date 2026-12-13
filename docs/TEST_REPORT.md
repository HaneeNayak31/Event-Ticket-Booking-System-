# Test Report

## Checks executed in this workspace

The following checks pass locally:

- Backend TypeScript lint: passed.
- Frontend TypeScript lint: passed.
- Backend unit and API security tests: passed.
- Frontend component tests: passed.
- Backend production build: passed.
- Frontend production build: passed.
- Prisma schema validation: passed.
- Docker Compose configuration validation: passed.

The database integration suite is present and configured for CI, but is not claimed as passed in this workspace because PostgreSQL is unavailable.

## Not executed here

PostgreSQL-backed migration, booking, cancellation, and concurrency tests require a running PostgreSQL server. Docker CLI is present, but Docker Desktop is not installed or running in this environment. These checks are configured in the CI workflow and should be run after PostgreSQL is available.

No coverage percentage or live deployment result is claimed.
