ALTER TABLE "trips" ADD COLUMN "adults" integer DEFAULT 2 NOT NULL;--> statement-breakpoint
ALTER TABLE "trips" ADD COLUMN "children" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "trips" ADD COLUMN "rooms" integer DEFAULT 1 NOT NULL;