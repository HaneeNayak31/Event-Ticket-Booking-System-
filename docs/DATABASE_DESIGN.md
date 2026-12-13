# Database Design

## Tables

### users

Stores account identity and authorization role.

- `id`: UUID primary key.
- `booking_ref`: unique human-readable `CUE-XXXXXX` pass reference.
- `idempotency_key`: optional retry key scoped by user and event through a composite unique index.
- `name`: required text.
- `email`: required, normalized, unique text.
- `password_hash`: required text; never returned to clients.
- `role`: constrained value, initially `user` or `admin`.
- `created_at`: timestamp with time zone.

### events

Stores bookable event inventory.

- `id`: UUID primary key.
- `event_code`: required unique text.
- `name`, `venue`, `category`: required text.
- `description`: event copy shown on the details view and seed data.
- `event_datetime`: timestamp with time zone.
- `ticket_price`: integer minor currency units to avoid floating-point errors.
- `seats_available`: non-negative integer.
- `created_at`, `updated_at`: timestamps with time zone.

### bookings

Stores an immutable record of the transaction's commercial terms and current status.

- `id`: UUID primary key.
- `user_id`: foreign key to `users`.
- `event_id`: foreign key to `events`.
- `tickets`: positive integer.
- `unit_price_at_booking`: integer minor currency units.
- `total_price`: integer minor currency units.
- `booking_datetime`: timestamp with time zone.
- `status`: constrained value, initially `confirmed` or `cancelled`.

## Integrity rules

- Unique indexes protect email and event code.
- Foreign keys prevent orphan bookings.
- Check constraints protect non-negative seats, positive tickets, and valid prices.
- Migrations are the source of truth for schema changes.
- Booking and cancellation update inventory and booking status in one transaction.

## Price history

Bookings store the unit price and total at booking time. Future event price changes therefore cannot rewrite historical purchases.
