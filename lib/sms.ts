import { and, eq, inArray } from "drizzle-orm"
import { messages } from "@/db/community"
import { database } from "@/db/connection"
import { slots } from "@/db/rental"
import { cars } from "@/db/schema"
import { local } from "./rental"
import { demo } from "./env"
export function smsReady() {
  const e = process.env
  return (
    !demo &&
    e.BOOKING_SMS_ENABLED === "true" &&
    !!e.BOOKING_SMS_TEMPLATE?.trim() &&
    !!e.TWILIO_AUTH_TOKEN &&
    /^AC[a-f0-9]{32}$/i.test(e.TWILIO_ACCOUNT_SID || "") &&
    /^MG[a-f0-9]{32}$/i.test(e.TWILIO_MESSAGING_SERVICE_SID || "")
  )
}
export async function sendConfirmation(booking: string, retry = false) {
  if (!smsReady()) return
  const db = database()
  const [claimed] = await db
    .update(messages)
    .set({ status: "sending", updated: new Date() })
    .where(
      and(
        eq(messages.booking, booking),
        inArray(messages.status, retry ? ["failed", "disabled", "queued"] : ["queued"]),
      ),
    )
    .returning()
  if (!claimed) return
  const [s] = await db
    .select({
      car: cars.name,
      phone: slots.phone,
      start: slots.start,
      end: slots.end,
      status: slots.status,
      payment: slots.payment,
    })
    .from(slots)
    .innerJoin(cars, eq(slots.car, cars.id))
    .where(eq(slots.id, booking))
  let status = "skipped",
    reference: string | null = null
  if (s?.payment && s.status === "confirmed" && s.phone && /^\+?91\d{10}$/.test(s.phone)) {
    const e = process.env,
      sid = e.TWILIO_ACCOUNT_SID!
    const tokens: Record<string, string> = {
      reference: booking,
      car: s.car,
      pickup: local(s.start).replace("T", " "),
      return: local(s.end).replace("T", " "),
    }
    const Body = e.BOOKING_SMS_TEMPLATE!.replace(
      /\{(reference|car|pickup|return)\}/g,
      (_, k) => tokens[k],
    )
    status = "review"
    try {
      const result = await fetch(
        "https://api.twilio.com/2010-04-01/Accounts/" + sid + "/Messages.json",
        {
          method: "POST",
          redirect: "error",
          signal: AbortSignal.timeout(8000),
          headers: {
            Authorization: "Basic " + Buffer.from(sid + ":" + e.TWILIO_AUTH_TOKEN).toString("base64"),
          },
          body: new URLSearchParams({
            To: "+" + s.phone.replace(/^\+/, ""),
            MessagingServiceSid: e.TWILIO_MESSAGING_SERVICE_SID!,
            Body,
          }),
        },
      )
      if (result.ok) {
        reference = (await result.json()).sid || null
        if (reference) status = "accepted"
      } else if (result.status >= 400 && result.status < 500) status = "failed"
    } catch {
      /* Unknown provider outcome. Avoid duplicate texts. */
    }
  }
  await db
    .update(messages)
    .set({ status, reference, updated: new Date() })
    .where(eq(messages.booking, booking))
}
