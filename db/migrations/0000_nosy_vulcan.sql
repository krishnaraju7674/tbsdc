CREATE TABLE "cars" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"category" text NOT NULL,
	"colour" text NOT NULL,
	"seats" integer NOT NULL,
	"fuel" text NOT NULL,
	"transmission" text NOT NULL,
	"images" text[] DEFAULT '{}' NOT NULL,
	"weekday" integer,
	"weekend" integer,
	"weekend_days" integer[] DEFAULT '{}' NOT NULL,
	"deposit" integer,
	"sample" boolean DEFAULT false NOT NULL,
	"published" boolean DEFAULT false NOT NULL,
	"featured" boolean DEFAULT false NOT NULL,
	CONSTRAINT "cars_slug_unique" UNIQUE("slug"),
	CONSTRAINT "safe_to_publish" CHECK (not "cars"."published" or (not "cars"."sample" and cardinality("cars"."images")>0)),
	CONSTRAINT "positive_amounts" CHECK ("cars"."weekday">0 and "cars"."weekend">0 and "cars"."deposit">=0),
	CONSTRAINT "seat_capacity" CHECK ("cars"."seats" between 2 and 20),
	CONSTRAINT "weekend_rates" CHECK (("cars"."weekend" is null and cardinality("cars"."weekend_days")=0) or ("cars"."weekday" is not null and "cars"."weekend" is not null and cardinality("cars"."weekend_days") between 1 and 6 and "cars"."weekend_days" <@ array[0,1,2,3,4,5,6]))
);
--> statement-breakpoint
ALTER TABLE "cars" ENABLE ROW LEVEL SECURITY;