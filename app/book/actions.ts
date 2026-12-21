"use server"
import { site, branchFor } from "@/config/site"
import { z } from "zod"
import { and, eq, sql } from "drizzle-orm"
import { authClient } from "@/lib/admin"
import { customerReady } from "@/lib/env"
import { database } from "@/db/connection"
import { slots } from "@/db/rental"
import { options, instant } from "@/lib/rental"
import { fleet } from "@/lib/inventory"
import { tripSchema, slug } from "@/lib/fleet"
import { calculate, expire } from "@/lib/reservations"
import { ready, razor, privateFiles } from "@/lib/payments"
import { saveImage } from "@/lib/private-image"

export async function otp(phone: string, token?: string) {
  if (
    !customerReady ||
    !z
      .string()
      .regex(/^\d{10}$/)
      .safeParse(phone).success
  )
    return false
  const api = (await authClient(true)).auth
  const number = "+91" + phone
  if (token === undefined) return !(await api.signInWithOtp({ phone: number })).error
  if (
    !z
      .string()
      .regex(/^\d{6}$/)
      .safeParse(token).success
  )
    return false
  return !(await api.verifyOtp({ phone: number, token, type: "sms" })).error
}
export async function checkout(input: unknown, form?: FormData) {
  if (!site.onlineBooking) return { error: "Please contact us by WhatsApp or phone to book." }
  const data = z.object({ car: slug, trip: tripSchema, options }).safeParse(input)
  if (!data.success || !data.data.trip.start || !data.data.trip.end)
    return { error: "Choose valid future dates and check your options." }
  const car = (await fleet()).find((c) => c.slug === data.data.car)
  if (!car || car.sample || branchFor(car.branch).area !== data.data.trip.area)
    return { error: "Online booking is unavailable for this car." }
  const start = instant(data.data.trip.start),
    end = instant(data.data.trip.end)
  let details
  try {
    details = await calculate(car, start, end, data.data.options)
  } catch {
    return { error: "Quote unavailable. Check availability, rates, coupon and delivery address." }
  }
  if (!form) return { price: details.price, distance: details.distance }
  if (!ready || !(form instanceof FormData) || form.get("total") !== String(details.price.total))
    return { error: "Pricing changed or payment is unavailable. Refresh the quote." }
  const {
    data: { user },
  } = await (await authClient()).auth.getUser()
  const name = z.string().trim().min(2).max(100).safeParse(form.get("driver"))
  if (
    !name.success ||
    !user?.phone_confirmed_at ||
    !user.phone ||
    user.phone.replace(/^\+/, "") !== "91" + form.get("phone")
  )
    return { error: "Verify your phone and enter the driver’s full name." }
  const id = crypto.randomUUID()
  const db = database()
  await expire()
  try {
    await db.insert(slots).values({
      id,
      car: car.id,
      driver: name.data,
      customer: user.id,
      phone: user.phone,
      details,
      status: "hold",
      start,
      end,
      until: new Date(+end + details.rules.buffer * 60000),
      expires: sql`clock_timestamp()+interval '10 minutes'`,
    })
  } catch {
    return { error: "We couldn’t hold this car. Check dates again." }
  }
  const keys = [id + "/licence", id + "/id"]
  try {
    await saveImage(form.get("licence"), keys[0])
    await saveImage(form.get("id"), keys[1])
    const orderId = await razor("orders", { amount: details.price.total, currency: "INR", receipt: id })
    const [saved] = await db
      .update(slots)
      .set({ orderId })
      .where(and(eq(slots.id, id), eq(slots.status, "hold"), sql`expires>now()`))
      .returning()
    if (!saved) throw Error()
    return { id }
  } catch {
    await db
      .update(slots)
      .set({ status: "expired" })
      .where(and(eq(slots.id, id), eq(slots.status, "hold")))
    await privateFiles().remove(keys)
    return { error: "Could not upload documents or start payment. Check the two images and try again." }
  }
}
