import { eq, sql, and } from "drizzle-orm"
import { database } from "@/db/connection"
import { slots, events } from "@/db/rental"
import { paymentEvent } from "@/lib/webhook"
import { site } from "@/config/site"
import { demo } from "@/lib/env"
import { after } from "next/server"
import { messages } from "@/db/community"
import { smsReady, sendConfirmation } from "@/lib/sms"
export async function POST(req: Request) {
  const id = req.headers.get("x-razorpay-event-id")
  if (!site.onlineBooking || demo || !id || id.length > 160) return new Response(null, { status: 400 })
  let payment
  try {
    payment = paymentEvent(
      Buffer.from(await req.arrayBuffer()),
      req.headers.get("x-razorpay-signature") || "",
      process.env.RAZORPAY_WEBHOOK_SECRET || "",
    )
  } catch {
    return new Response(null, { status: 400 })
  }
  if (!payment) return Response.json({ ok: true })
  const p = payment
  const booking = await database().transaction(async (tx) => {
    const [event] = await tx
      .insert(events)
      .values({ id, payment: p.id, orderId: p.order_id, amount: p.amount, result: "review" })
      .onConflictDoNothing()
      .returning()
    if (!event) return
    const [slot] = await tx.select().from(slots).where(eq(slots.orderId, p.order_id)).for("update")
    if (!slot || slot.details?.price.total !== p.amount) return
    if (slot.payment === p.id) {
      await tx.update(events).set({ result: "duplicate" }).where(eq(events.id, id))
      return
    }
    if (slot.status !== "hold") return
    const [paid] = await tx
      .update(slots)
      .set({ status: "confirmed", payment: p.id })
      .where(and(eq(slots.id, slot.id), sql`expires>clock_timestamp()`))
      .returning()
    if (!paid) return
    await tx.update(events).set({ result: "confirmed" }).where(eq(events.id, id))
    await tx
      .insert(messages)
      .values({ booking: paid.id, status: smsReady() ? "queued" : "disabled" })
      .onConflictDoNothing()
    return paid.id
  })
  if (booking) after(() => sendConfirmation(booking))
  return Response.json({ ok: true })
}
