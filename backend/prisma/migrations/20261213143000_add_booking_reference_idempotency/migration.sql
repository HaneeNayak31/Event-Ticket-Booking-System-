ALTER TABLE "bookings" ADD COLUMN "booking_ref" TEXT,
  ADD COLUMN "idempotency_key" TEXT;

UPDATE "bookings"
SET "booking_ref" = 'CUE-' || upper(substr(replace("id"::text, '-', ''), 1, 6))
WHERE "booking_ref" IS NULL;

ALTER TABLE "bookings" ALTER COLUMN "booking_ref" SET NOT NULL;

CREATE UNIQUE INDEX "bookings_booking_ref_key" ON "bookings"("booking_ref");
CREATE UNIQUE INDEX "bookings_user_id_event_id_idempotency_key_key"
  ON "bookings"("user_id", "event_id", "idempotency_key");
