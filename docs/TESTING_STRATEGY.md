# Testing Strategy

## Workflow

Every meaningful feature follows Red-Green-Refactor:

1. State the behaviour.
2. Write a failing test.
3. Implement the smallest passing change.
4. Refactor while keeping tests green.

## Test levels

- Unit tests: validation, price calculations, time rules, and pure business decisions.
- API tests: request validation, status codes, authentication, authorization, and response shape.
- Database integration tests: constraints, migrations, persistence, and transactions.
- Frontend tests: forms, filters, loading states, empty states, errors, success feedback, and permissions.
- End-to-end tests: one or two critical user journeys if local browser execution is practical.

The PostgreSQL integration suite is enabled with `RUN_DB_TESTS=true`. It covers concurrent booking contention, private booking history, cancellation, and seat restoration.

## Critical cases

- Duplicate email and event code.
- Invalid dates, prices, seats, and quantities.
- Past or sold-out events.
- Combined search filters.
- Concurrent bookings competing for the final seats.
- Booking history isolation between users.
- Unauthorized, late, and repeated cancellation.
- Seat restoration after cancellation.

## Coverage philosophy

Coverage should be meaningful rather than an arbitrary percentage target. Business-critical rules and transaction boundaries receive priority.
