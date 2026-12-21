CREATE TABLE "coupons" (
	"code" text PRIMARY KEY NOT NULL,
	"percent" integer NOT NULL,
	"expires" timestamp with time zone NOT NULL
);
--> statement-breakpoint
ALTER TABLE "coupons" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "payment_events" (
	"id" text PRIMARY KEY NOT NULL,
	"payment" text NOT NULL,
	"order_id" text NOT NULL,
	"amount" integer NOT NULL,
	"result" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "payment_events" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "rental_settings" (
	"id" integer PRIMARY KEY NOT NULL,
	"config" jsonb NOT NULL
);
--> statement-breakpoint
ALTER TABLE "rental_settings" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "reservations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"car" uuid NOT NULL,
	"start" timestamp with time zone NOT NULL,
	"end" timestamp with time zone NOT NULL,
	"until" timestamp with time zone NOT NULL,
	"expires" timestamp with time zone,
	"status" text NOT NULL,
	"customer" uuid,
	"driver" text,
	"phone" text,
	"order_id" text,
	"payment" text,
	"approved" boolean DEFAULT false,
	"details" jsonb,
	"log" jsonb,
	"refund_id" text,
	"refund_amount" integer,
	CONSTRAINT "reservations_order_id_unique" UNIQUE("order_id"),
	CONSTRAINT "reservations_payment_unique" UNIQUE("payment")
);
--> statement-breakpoint
ALTER TABLE "reservations" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "reservations" ADD CONSTRAINT "reservations_car_cars_id_fk" FOREIGN KEY ("car") REFERENCES "public"."cars"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
CREATE EXTENSION IF NOT EXISTS btree_gist;
--> statement-breakpoint
ALTER TABLE reservations ADD CONSTRAINT valid_window CHECK ("start"<"end" AND "end" <= until AND (status <> 'hold' OR expires IS NOT NULL)),
ADD CONSTRAINT no_double_booking EXCLUDE USING gist (car WITH =, tstzrange("start",until,'[)') WITH &&) WHERE (status IN ('hold','confirmed','service','out','returned'));
--> statement-breakpoint
ALTER TABLE coupons ADD CHECK (percent BETWEEN 1 AND 100);
