"use server"
import { z } from "zod"
import { eq, and } from "drizzle-orm"
import { redirect } from "next/navigation"
import { requireAdmin } from "@/lib/admin"
import { database } from "@/db/connection"
import { slots, settings, coupons } from "@/db/rental"
import { instant, rules, returnFees, refund } from "@/lib/rental"
import { expire, config } from "@/lib/reservations"
import { saveImage } from "@/lib/private-image"
import { razor } from "@/lib/payments"
const time = z.iso.datetime({ local: true, precision: -1 }).transform(instant)
const amount = z
  .string()
  .regex(/^\d+(\.\d{1,2})?$/)
  .transform((v) => Math.round(Number(v) * 100))
export async function manage(f: FormData) {
  await requireAdmin()
  const db = database()
  const get = (k: string) => f.get(k)
  const money = (k: string) => amount.parse(get(k))
  const op = get("op")
  try {
    if (op === "rules") {
      const values = rules.parse({
        buffer: z.string().min(1).pipe(z.coerce.number()).parse(get("buffer")),
        grace: z.string().min(1).pipe(z.coerce.number()).parse(get("grace")),
        hour: money("hour"),
        late: money("late"),
        extraKm: money("extraKm"),
        pass: get("pass") ? money("pass") : null,
        deliveryKm: get("deliveryKm") ? money("deliveryKm") : null,
        plans: { 120: money("120"), 300: money("300"), unlimited: money("unlimited") },
        tiers: JSON.parse(String(get("tiers"))),
      })
      await db
        .insert(settings)
        .values({ id: 1, config: values })
        .onConflictDoUpdate({ target: settings.id, set: { config: values } })
    } else if (op === "coupon") {
      const values = {
        code: z
          .string()
          .trim()
          .toUpperCase()
          .regex(/^[A-Z0-9_-]{1,30}$/)
          .parse(get("code")),
        percent: z.coerce.number().int().min(1).max(100).parse(get("percent")),
        expires: time.parse(get("expires")),
      }
      await db.insert(coupons).values(values).onConflictDoUpdate({ target: coupons.code, set: values })
    } else if (op === "service") {
      await expire()
      const start = time.parse(get("start")),
        end = time.parse(get("end"))
      await db
        .insert(slots)
        .values({
          car: z.uuid().parse(get("car")),
          status: "service",
          start,
          end,
          until: new Date(+end + ((await config())?.buffer ?? 0) * 60000),
        })
    } else {
      const id = z.uuid().parse(get("id"))
      const [s] = await db.select().from(slots).where(eq(slots.id, id))
      if (!s) throw Error()
      const match = and(eq(slots.id, id), eq(slots.status, s.status))
      if (op === "release" && s.status === "service") await db.delete(slots).where(match)
      else if (s.details && s.payment) {
        const { price, rules: r } = s.details
        const change: Partial<typeof slots.$inferInsert> = {}
        if (op === "approve" && s.status === "confirmed") change.approved = true
        else if (op === "extend" && ["confirmed", "out"].includes(s.status)) {
          const end = time.parse(get("end"))
          if (end <= s.end) throw Error()
          change.end = end
          change.until = new Date(+end + r.buffer * 60000)
          change.log = {
            ...s.log,
            extensionDue: z.number().int().max(2147483647).parse(money("extensionDue")),
          }
        } else if (op === "cancel" && s.status === "confirmed") {
          change.status = "cancelled"
          change.refundAmount = refund(r, price.total, (+s.start - Date.now()) / 3600000)
        } else if (
          op === "refund" &&
          s.status === "cancelled" &&
          !s.refundId &&
          get("confirm") === "on"
        ) {
          const value = money("amount")
          if (!value || value > price.total) throw Error()
          const [locked] = await db
            .update(slots)
            .set({ status: "refunding", refundAmount: value })
            .where(match)
            .returning()
          if (!locked) throw Error()
          const refundId = await razor("payments/" + s.payment + "/refund", { amount: value }, id)
          await db.update(slots).set({ refundId, status: "refund_requested" }).where(eq(slots.id, id))
        } else if (
          (op === "pickup" && s.status === "confirmed" && s.approved) ||
          (op === "return" && s.status === "out")
        ) {
          const km = z.coerce
            .number()
            .int()
            .min(0)
            .max(9999999)
            .parse(z.string().min(1).parse(get("km")))
          const fuel = z.coerce
            .number()
            .min(0)
            .max(100)
            .parse(z.string().min(1).parse(get("fuel")))
          const photo = op + "-" + crypto.randomUUID()
          const log: Record<string, string | number> = {
            ...s.log,
            [op + "Km"]: km,
            [op + "Fuel"]: fuel,
            [op + "Photo"]: photo,
            [op + "Time"]: new Date().toISOString(),
          }
          if (op === "pickup") {
            if (Date.now() < +s.start || Date.now() >= +s.end) throw Error()
            change.status = "out"
          } else {
            const driven = km - Number(log.pickupKm)
            if (driven < 0) throw Error()
            log.returnDue = returnFees(r, driven, price.included, (Date.now() - +s.end) / 60000)
            change.status = "returned"
            change.until = new Date(Math.max(+s.until, Date.now() + r.buffer * 60000))
          }
          await saveImage(get("photo"), id + "/" + photo)
          change.log = log
        } else throw Error()
        if (op !== "refund") {
          const [updated] = await db.update(slots).set(change).where(match).returning()
          if (!updated) throw Error()
        }
      } else throw Error()
    }
  } catch {
    redirect("/admin/rentals?error=1")
  }
  redirect("/admin/rentals")
}
