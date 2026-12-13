# Engineering Decisions

## TypeScript, Express, and React

Chosen because they match the user's existing skills, satisfy the permitted technology choices, and keep the learning focused on backend correctness and relational data rather than a new programming language.

## PostgreSQL

Chosen because seat inventory requires durable storage, relational integrity, and transactions. MongoDB experience remains useful, but PostgreSQL is a better fit for the core consistency rules.

## Prisma

Chosen to make schema migrations and typed database access approachable while still teaching SQL relationships and transactions. We will inspect generated queries and avoid hiding important consistency behaviour behind abstractions.

## Public event discovery

Event listing and search will be public. Booking, booking history, cancellation, and administrative actions require authentication. This provides a useful user experience while keeping private operations protected.

## Minimal state management

React context will handle authentication. Page-local state will handle filters and forms. A larger state library will be added only if actual shared-state complexity justifies it.

## Money representation

Prices will use integer minor currency units, preventing floating-point rounding errors.
