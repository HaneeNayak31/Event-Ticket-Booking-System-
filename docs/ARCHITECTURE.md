# Architecture

## Overview

This project will be a modular monolith with a React single-page frontend, an Express REST API, and PostgreSQL.

```text
Browser
  -> React pages and components
  -> HTTP service functions
  -> Express routes
  -> validation, authentication, authorization
  -> application services
  -> Prisma transaction/query layer
  -> PostgreSQL
```

## Backend boundaries

- `auth`: registration, login, password hashing, token creation.
- `users`: user identity and role data.
- `events`: event commands, listing, and filtering.
- `bookings`: booking, history, cancellation, and inventory rules.
- `middleware`: authentication, authorization, validation, and error handling.
- `config`: environment parsing and runtime configuration.

Routes will translate HTTP requests. Services will own business rules. Database code will own persistence concerns. This keeps responsibilities visible without creating unnecessary layers.

## Frontend boundaries

- Pages represent user journeys.
- Components represent reusable visual and interaction units.
- Services contain API calls.
- Auth context holds the current session state.
- Local component state handles forms, filters, loading, and errors until broader shared state is genuinely needed.

## Key flows

### Booking

1. The user submits a ticket quantity.
2. The API authenticates the user and validates the input.
3. A PostgreSQL transaction conditionally decreases available seats.
4. If the update affects no row, the request fails without creating a booking.
5. Otherwise, the transaction creates a confirmed booking using the current event price.

### Cancellation

1. The API authenticates the user.
2. The service checks ownership, status, and event time.
3. One transaction marks the booking cancelled and restores its seats.
4. Either both changes commit or neither does.

## Alternatives considered

- Microservices were rejected because the domain is small and a single deployable unit is easier to understand and verify.
- Redux was deferred because the initial state-sharing needs are limited.
- SQLite was not selected because PostgreSQL better represents the intended concurrency model.
