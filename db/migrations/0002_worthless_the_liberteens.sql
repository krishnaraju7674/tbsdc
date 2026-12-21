CREATE TABLE "extension_requests" (
	"booking" uuid PRIMARY KEY NOT NULL,
	"original" timestamp with time zone NOT NULL,
	"requested" timestamp with time zone NOT NULL,
	"amount" integer,
	"status" text NOT NULL,
	CONSTRAINT "later_return" CHECK ("extension_requests"."requested" > "extension_requests"."original" and "extension_requests"."amount">=0)
);
--> statement-breakpoint
ALTER TABLE "extension_requests" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "confirmation_sms" (
	"booking" uuid PRIMARY KEY NOT NULL,
	"status" text DEFAULT 'queued' NOT NULL,
	"reference" text,
	"updated" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "confirmation_sms" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "local_content" (
	"kind" text NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"summary" text NOT NULL,
	"body" text NOT NULL,
	"question" text,
	"answer" text,
	"distance" integer,
	"published" boolean DEFAULT false NOT NULL,
	"updated" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "local_content_kind_slug_pk" PRIMARY KEY("kind","slug"),
	CONSTRAINT "content_kind" CHECK ("local_content"."kind" in ('area','post'))
);
--> statement-breakpoint
ALTER TABLE "local_content" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "trip_reviews" (
	"booking" uuid PRIMARY KEY NOT NULL,
	"stars" integer NOT NULL,
	"body" text NOT NULL,
	"published" boolean DEFAULT false NOT NULL,
	"created" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "rating" CHECK ("trip_reviews"."stars" between 1 and 5)
);
--> statement-breakpoint
ALTER TABLE "trip_reviews" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "extension_requests" ADD CONSTRAINT "extension_requests_booking_reservations_id_fk" FOREIGN KEY ("booking") REFERENCES "public"."reservations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "confirmation_sms" ADD CONSTRAINT "confirmation_sms_booking_reservations_id_fk" FOREIGN KEY ("booking") REFERENCES "public"."reservations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trip_reviews" ADD CONSTRAINT "trip_reviews_booking_reservations_id_fk" FOREIGN KEY ("booking") REFERENCES "public"."reservations"("id") ON DELETE no action ON UPDATE no action;