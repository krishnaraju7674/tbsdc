import "server-only"
import { and, eq, gt, lt, sql, inArray } from "drizzle-orm"
import { database } from "@/db/connection"
import { slots, settings, coupons } from "@/db/rental"
import { catalogueOnly as demo } from "./env"
import { instant, local, rules, quote, type Options } from "./rental"
import type { Car, Trip } from "./fleet"
import { branchFor } from "@/config/site"
export async function config() {
  if (demo) return null
  const [row] = await database().select().from(settings).where(eq(settings.id, 1))
  return row ? rules.parse(row.config) : null
}
export async function expire() {
  await database()
    .update(slots)
    .set({ status: "expired" })
    .where(and(eq(slots.status, "hold"), sql`expires <= now()`))
}
export async function busy(start: Date, end: Date, car?: string) {
  if (demo) return []
  return database()
    .select({ car: slots.car, start: slots.start, until: slots.until })
    .from(slots)
    .where(
      and(
        car ? eq(slots.car, car) : undefined,
        lt(slots.start, end),
        gt(slots.until, start),
        inArray(slots.status, ["service", "hold", "confirmed", "out", "returned"]),
        sql`(status <> 'hold' or expires > now())`,
      ),
    )
}
export async function available(cars: Car[], trip: Trip) {
  if (!trip.start || !trip.end || demo) return cars
  const r = await config()
  const blocked = await busy(
    instant(trip.start),
    new Date(+instant(trip.end) + (r?.buffer ?? 0) * 60000),
  )
  return cars.filter((c) => !blocked.some((b) => b.car === c.id))
}
export async function calculate(car: Car, start: Date, end: Date, o: Options) {
  const r = await config()
  if (!r || start <= new Date()) throw Error("Check dates and rates")
  let percent = 0,
    distance = 0
  if (o.coupon) {
    const [row] = await database()
      .select()
      .from(coupons)
      .where(and(eq(coupons.code, o.coupon), gt(coupons.expires, new Date())))
    if (!row) throw Error("Invalid or expired coupon")
    percent = row.percent
  }
  if (o.delivery) {
    const origin = branchFor(car.branch).map
    const url = new URL("https://maps.googleapis.com/maps/api/distancematrix/json")
    url.search = new URLSearchParams({
      origins: origin.latitude + "," + origin.longitude,
      destinations: o.address,
      key: process.env.MAPS_SERVER_KEY || "",
    }).toString()
    const data = await (await fetch(url, { cache: "no-store" })).json()
    distance = Math.ceil(data.rows?.[0]?.elements?.[0]?.distance?.value / 1000)
    if (!Number.isSafeInteger(distance) || distance <= 0)
      throw Error("Unable to verify delivery distance")
  }
  const until = new Date(+end + r.buffer * 60000)
  if ((await busy(start, until, car.id)).length) throw Error("Dates unavailable")
  return {
    area: branchFor(car.branch).area,
    rules: r,
    options: o,
    distance,
    price: quote(car, r, start, end, o, percent, distance),
  }
}
export async function calendar(id: string) {
  const rows = await busy(new Date(), new Date("9999-12-31"), id)
  return rows.map((b) => [local(b.start), local(b.until)])
}
