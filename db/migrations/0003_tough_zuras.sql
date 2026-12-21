CREATE TABLE "owner_leads" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"phone" text NOT NULL,
	"branch" text NOT NULL,
	"model" text NOT NULL,
	"year" integer NOT NULL,
	"status" text DEFAULT 'new' NOT NULL,
	"created" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "owner_status" CHECK ("owner_leads"."status" in ('new','contacted','closed'))
);
--> statement-breakpoint
ALTER TABLE "owner_leads" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "cars" ADD COLUMN "branch" text DEFAULT 'hyderabad' NOT NULL;