CREATE TYPE "Role" AS ENUM ('USER', 'ADMIN');
CREATE TYPE "BookingStatus" AS ENUM ('CONFIRMED', 'CANCELLED');

CREATE TABLE "users" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "password_hash" TEXT NOT NULL,
  "role" "Role" NOT NULL DEFAULT 'USER',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

CREATE TABLE "events" (
  "id" TEXT NOT NULL,
  "event_code" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "venue" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "event_datetime" TIMESTAMP(3) NOT NULL,
  "ticket_price" INTEGER NOT NULL,
  "seats_available" INTEGER NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "events_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "events_event_code_key" ON "events"("event_code");
CREATE INDEX "events_event_datetime_idx" ON "events"("event_datetime");
CREATE INDEX "events_category_idx" ON "events"("category");

CREATE TABLE "bookings" (
  "id" TEXT NOT NULL,
  "user_id" TEXT NOT NULL,
  "event_id" TEXT NOT NULL,
  "tickets" INTEGER NOT NULL,
  "unit_price_at_booking" INTEGER NOT NULL,
  "total_price" INTEGER NOT NULL,
  "booking_datetime" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "status" "BookingStatus" NOT NULL DEFAULT 'CONFIRMED',
  CONSTRAINT "bookings_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "bookings_user_id_booking_datetime_idx" ON "bookings"("user_id", "booking_datetime");
CREATE INDEX "bookings_event_id_status_idx" ON "bookings"("event_id", "status");
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
