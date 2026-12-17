CREATE TABLE "trips" (
	"id" serial PRIMARY KEY,
	"destination" text NOT NULL,
	"country" text NOT NULL,
	"description" text NOT NULL,
	"price" numeric(10,2) NOT NULL,
	"departureDate" date NOT NULL,
	"returnDate" date NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
