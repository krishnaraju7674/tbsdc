import { pgTable, uuid, text, timestamp, integer, jsonb, boolean } from "drizzle-orm/pg-core"
import { cars } from "./schema"
import type { Rules, Options, quote } from "../lib/rental"
const date = (name: string) => timestamp(name, { withTimezone: true })
export const settings = pgTable("rental_settings", {
  id: integer().primaryKey(),
  config: jsonb().$type<Rules>().notNull(),
}).enableRLS()
export const coupons = pgTable("coupons", {
  code: text().primaryKey(),
  percent: integer().notNull(),
  expires: date("expires").notNull(),
}).enableRLS()
export const slots = pgTable("reservations", {
  id: uuid().defaultRandom().primaryKey(),
  car: uuid()
    .references(() => cars.id)
    .notNull(),
  start: date("start").notNull(),
  end: date("end").notNull(),
  until: date("until").notNull(),
  expires: date("expires"),
  status: text().notNull(),
  customer: uuid(),
  driver: text(),
  phone: text(),
  orderId: text("order_id").unique(),
  payment: text().unique(),
  approved: boolean().default(false),
  details: jsonb().$type<{
    area?: string
    rules: Rules
    options: Options
    price: ReturnType<typeof quote>
    distance: number
  }>(),
  log: jsonb().$type<Record<string, string | number>>(),
  refundId: text("refund_id"),
  refundAmount: integer("refund_amount"),
}).enableRLS()
export const events = pgTable("payment_events", {
  id: text().primaryKey(),
  payment: text().notNull(),
  orderId: text("order_id").notNull(),
  amount: integer().notNull(),
  result: text().notNull(),
}).enableRLS()
