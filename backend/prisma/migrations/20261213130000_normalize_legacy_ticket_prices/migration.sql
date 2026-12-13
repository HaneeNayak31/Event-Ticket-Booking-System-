-- Older local seed rows stored rupee values directly (for example 4800)
-- while the production contract stores paise (for example 480000).
UPDATE "events"
SET "ticket_price" = "ticket_price" * 100
WHERE "ticket_price" > 0 AND "ticket_price" < 10000;

UPDATE "bookings"
SET
  "unit_price_at_booking" = "unit_price_at_booking" * 100,
  "total_price" = "total_price" * 100
WHERE "unit_price_at_booking" > 0 AND "unit_price_at_booking" < 10000;
