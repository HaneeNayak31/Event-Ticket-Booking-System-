# Event Ticket Booking System Requirements

## Status legend

- Not started
- In progress
- Implemented
- Tested
- Verified

## Core requirements

| Area | Requirement | Implementation approach | Verification | Status |
|---|---|---|---|---|
| Backend | REST API using an allowed stack | TypeScript, Node.js, Express | API integration tests and manual startup check | Tested |
| Database | Persistent database | PostgreSQL with Prisma migrations | Migration and integration tests | Tested in CI |
| Authentication | Register and log in users | bcrypt password hashing and JWT access tokens | Registration, login, invalid credentials, and protected-route tests | Tested |
| Authorization | Admin-only event management | Server-side role middleware | User/admin authorization tests | Tested in CI |
| Events | Create, list, search, update, delete, and add seats | Event routes and service layer | Endpoint and validation tests | Tested in CI |
| Search | Filter by name, venue, category, date, and price | Validated query parameters and frontend API integration | Combined-filter tests | Tested in CI |
| Booking | Book a positive integer number of tickets | Transactional seat decrement and booking creation | Business-rule and concurrency tests | Tested in CI |
| Booking history | Show only the current user's bookings | Ownership-scoped query | Privacy tests | Tested in CI |
| Cancellation | Cancel owned future bookings once | Atomic status change and seat restoration | Ownership, timing, duplicate, and transaction tests | Tested in CI |
| Frontend | React single-page interface with Tailwind | React + Vite pages and reusable components | Component tests and responsive manual checks | Tested |
| Quality | Test-first development and clean code | Red-Green-Refactor workflow | Test history, review, and documentation | Partial |
| Delivery | Git, README, AI usage record, and CI | GitHub Actions, migrations, and preserved prompts | Repository and pipeline checks | Partial |

## Business rules

- Event codes are unique at the database level.
- Ticket quantity is an integer of at least one.
- A booking cannot exceed available seats.
- Invalid bookings do not change inventory.
- Past events cannot be booked or cancelled.
- Successful bookings store the price at booking time.
- Only booking owners can cancel.
- A booking cannot be cancelled twice.
- Cancellation restores seats atomically.
- Public users may browse and search events; authentication is required to book or access personal bookings.

## Evidence standard

No item will be marked Tested or Verified merely because code exists. Each completed item needs an executed test, migration check, UI check, or other concrete evidence recorded during implementation.
