import { sql } from "drizzle-orm"
import { pgTable, uuid, text, integer, boolean, check, timestamp } from "drizzle-orm/pg-core"
import { categories, fuels, gears } from "../lib/fleet"

// One row per physical car. Monetary amounts are integer paise. Null denotes an unpublished rate.
export const cars = pgTable(
  "cars",
  {
    id: uuid().defaultRandom().primaryKey(),
    branch: text().notNull().default("hyderabad"),
    slug: text().unique().notNull(),
    name: text().notNull(),
    category: text({ enum: categories }).notNull(),
    colour: text().notNull(),
    seats: integer().notNull(),
    fuel: text({ enum: fuels }).notNull(),
    transmission: text({ enum: gears }).notNull(),
    images: text().array().notNull().default([]),
    weekday: integer(),
    weekend: integer(),
    weekendDays: integer("weekend_days").array().notNull().default([]),
    deposit: integer(),
    sample: boolean().notNull().default(false),
    published: boolean().notNull().default(false),
    featured: boolean().notNull().default(false),
  },
  (t) => [
    check(
      "safe_to_publish",
      sql`not ${t.published} or (not ${t.sample} and cardinality(${t.images})>0)`,
    ),
    check("positive_amounts", sql`${t.weekday}>0 and ${t.weekend}>0 and ${t.deposit}>=0`),
    check("seat_capacity", sql`${t.seats} between 2 and 20`),
    check(
      "weekend_rates",
      sql`(${t.weekend} is null and cardinality(${t.weekendDays})=0) or (${t.weekday} is not null and ${t.weekend} is not null and cardinality(${t.weekendDays}) between 1 and 6 and ${t.weekendDays} <@ array[0,1,2,3,4,5,6])`,
    ),
  ],
).enableRLS()

export const leads = pgTable(
  "owner_leads",
  {
    id: uuid().defaultRandom().primaryKey(),
    name: text().notNull(),
    phone: text().notNull(),
    branch: text().notNull(),
    model: text().notNull(),
    year: integer().notNull(),
    status: text().notNull().default("new"),
    created: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [check("owner_status", sql`${t.status} in ('new','contacted','closed')`)],
).enableRLS()
