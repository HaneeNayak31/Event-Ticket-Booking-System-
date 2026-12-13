ALTER TABLE "events"
  ADD CONSTRAINT "events_ticket_price_nonnegative" CHECK ("ticket_price" >= 0),
  ADD CONSTRAINT "events_seats_available_nonnegative" CHECK ("seats_available" >= 0);

ALTER TABLE "bookings"
  ADD CONSTRAINT "bookings_tickets_positive" CHECK ("tickets" >= 1),
  ADD CONSTRAINT "bookings_prices_nonnegative" CHECK ("unit_price_at_booking" >= 0 AND "total_price" >= 0);
