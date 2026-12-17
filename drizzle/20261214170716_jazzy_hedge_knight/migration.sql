ALTER TABLE "trips" ADD COLUMN "bookingDeadline" date;--> statement-breakpoint
ALTER TABLE "trips" ADD COLUMN "breakfast" boolean DEFAULT false NOT NULL;