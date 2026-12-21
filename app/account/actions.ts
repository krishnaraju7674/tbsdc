"use server"
import { and, eq, gt, lt, inArray, ne } from "drizzle-orm"
import { redirect } from "next/navigation"
import { z } from "zod"
import { database } from "@/db/connection"
import { slots } from "@/db/rental"
import { extensions, reviews } from "@/db/community"
import { customer } from "@/lib/customer"
import { authClient } from "@/lib/admin"
import { instant, local, refund } from "@/lib/rental"
import { expire } from "@/lib/reservations"

export async function logout() {
  if (await customer()) await (await authClient(true)).auth.signOut({ scope: "local" })
  redirect("/account")
}
export async function changeTrip(f: FormData) {
  const owner = await customer()
  if (!owner) redirect("/account")
  try {
    const booking = z.uuid().parse(f.get("booking"))
    const op = z.enum(["cancel", "review", "request", "accept"]).parse(f.get("op"))
    if (op === "accept" || op === "request") await expire()
    await database().transaction(async (tx) => {
      const [s] = await tx
        .select()
        .from(slots)
        .where(and(eq(slots.id, booking), eq(slots.customer, owner)))
        .for("update")
      if (!s?.payment || !s.details) throw Error()
      const { rules, price } = s.details
      if (op === "review" && s.status === "returned") {
        z.literal("on").parse(f.get("consent"))
        const stars = z.coerce.number().int().min(1).max(5).parse(f.get("stars"))
        const body = z.string().trim().min(5).max(800).parse(f.get("body"))
        await tx.insert(reviews).values({ booking, stars, body })
        return
      }
      if (op === "cancel" && s.status === "confirmed" && +s.start > Date.now()) {
        z.literal("on").parse(f.get("consent"))
        await tx
          .update(slots)
          .set({
            status: "cancelled",
            refundAmount: refund(rules, price.total, (+s.start - Date.now()) / 3600000),
          })
          .where(eq(slots.id, booking))
        await tx.delete(extensions).where(eq(extensions.booking, booking))
        return
      }
      if (!["confirmed", "out"].includes(s.status) || +s.end <= Date.now()) throw Error()
      const raw = z
        .string()
        .regex(/^\d{4}-\d\d-\d\dT\d\d:\d\d$/)
        .parse(f.get("end"))
      const requested = instant(raw)
      if (local(requested) !== raw || requested <= s.end) throw Error()
      const until = new Date(+requested + rules.buffer * 60000)
      if (op === "request") {
        const [conflict] = await tx
          .select({ id: slots.id })
          .from(slots)
          .where(
            and(
              eq(slots.car, s.car),
              ne(slots.id, booking),
              gt(slots.until, s.until),
              lt(slots.start, until),
              inArray(slots.status, ["service", "hold", "confirmed", "out", "returned"]),
            ),
          )
          .limit(1)
        if (conflict) throw Error()
        const values = { original: s.end, requested, status: "pending", amount: null }
        await tx
          .insert(extensions)
          .values({ booking, ...values })
          .onConflictDoUpdate({ target: extensions.booking, set: values })
      } else if (op === "accept") {
        const [quote] = await tx
          .update(extensions)
          .set({ status: "accepted" })
          .where(
            and(
              eq(extensions.booking, booking),
              eq(extensions.original, s.end),
              eq(extensions.requested, requested),
              eq(extensions.status, "quoted"),
              eq(extensions.amount, z.coerce.number().int().parse(f.get("amount"))),
            ),
          )
          .returning()
        if (!quote || quote.amount === null) throw Error()
        const extensionDue = Number(s.log?.extensionDue || 0) + quote.amount
        await tx
          .update(slots)
          .set({ end: requested, until, log: { ...s.log, extensionDue } })
          .where(eq(slots.id, booking))
      } else throw Error()
    })
  } catch {
    redirect("/account?notice=error")
  }
  redirect("/account?notice=saved")
}
