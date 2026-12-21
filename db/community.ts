import { pgTable, uuid, text, timestamp, integer, boolean, primaryKey, check } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"
import { slots } from "./rental"

export const pages = pgTable(
  "local_content",
  {
    kind: text({ enum: ["area", "post"] }).notNull(),
    slug: text().notNull(),
    title: text().notNull(),
    summary: text().notNull(),
    body: text().notNull(),
    question: text(),
    answer: text(),
    distance: integer(),
    published: boolean().notNull().default(false),
    updated: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.kind, t.slug] }),
    check("content_kind", sql`${t.kind} in ('area','post')`),
  ],
).enableRLS()

export const reviews = pgTable(
  "trip_reviews",
  {
    booking: uuid()
      .primaryKey()
      .references(() => slots.id),
    stars: integer().notNull(),
    body: text().notNull(),
    published: boolean().notNull().default(false),
    created: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [check("rating", sql`${t.stars} between 1 and 5`)],
).enableRLS()

export const extensions = pgTable(
  "extension_requests",
  {
    booking: uuid()
      .primaryKey()
      .references(() => slots.id),
    original: timestamp({ withTimezone: true }).notNull(),
    requested: timestamp({ withTimezone: true }).notNull(),
    amount: integer(),
    status: text().notNull(),
  },
  (t) => [check("later_return", sql`${t.requested} > ${t.original} and ${t.amount}>=0`)],
).enableRLS()

export const messages = pgTable("confirmation_sms", {
  booking: uuid()
    .primaryKey()
    .references(() => slots.id),
  status: text().notNull().default("queued"),
  reference: text(),
  updated: timestamp({ withTimezone: true }).notNull().defaultNow(),
}).enableRLS()
