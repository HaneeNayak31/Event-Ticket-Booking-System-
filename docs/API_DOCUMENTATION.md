# API Documentation

All JSON errors use `{ "error": "..." }`. Event discovery is public. Booking, personal bookings, and administrative routes require a bearer token.

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create a user account |
| POST | `/api/auth/login` | Public | Authenticate and receive a JWT |
| GET | `/api/events` | Public | List upcoming events |
| GET | `/api/events/search` | Public | Filter upcoming events by name, venue, category, dates, and price |
| POST | `/api/events` | Admin | Create an event |
| PUT | `/api/events/:id` | Admin | Update an event |
| DELETE | `/api/events/:id` | Admin | Delete an event |
| POST | `/api/events/:id/add-seats` | Admin | Increase inventory |
| POST | `/api/events/:id/book` | User | Book tickets with `{ "tickets": 2 }`; optional `Idempotency-Key` header; tickets must be a positive integer and cannot exceed available seats |
| GET | `/api/bookings/me` | User | List the current user's bookings |
| POST | `/api/bookings/:id/cancel` | Owner | Cancel a future confirmed booking |

Prices are integer minor currency units. Successful booking responses include `bookingRef`, the event, quantity, original unit price, total price, timestamp, and status. Reusing an idempotency key for the same user and event returns the original booking without decrementing inventory again.
