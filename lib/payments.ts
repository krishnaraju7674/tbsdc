import "server-only"
import { createClient } from "@supabase/supabase-js"
import { site } from "@/config/site"
import { demo } from "./env"
export const ready = Boolean(
  site.onlineBooking &&
  !demo &&
  process.env.SUPABASE_URL &&
  process.env.SUPABASE_PUBLISHABLE_KEY &&
  process.env.SUPABASE_SECRET_KEY &&
  process.env.RAZORPAY_KEY_ID &&
  process.env.RAZORPAY_KEY_SECRET &&
  process.env.RAZORPAY_WEBHOOK_SECRET,
)
export function privateFiles() {
  return createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  }).storage.from("rental-private")
}
export async function razor(path: string, body: object, reference?: string) {
  if (!ready) throw Error("Payments unavailable")
  const key = Buffer.from(process.env.RAZORPAY_KEY_ID + ":" + process.env.RAZORPAY_KEY_SECRET).toString(
    "base64",
  )
  const response = await fetch("https://api.razorpay.com/v1/" + path, {
    method: "POST",
    headers: {
      Authorization: "Basic " + key,
      "Content-Type": "application/json",
      ...(reference ? { "X-Refund-Idempotency": reference } : {}),
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(12000),
  })
  if (!response.ok) throw Error("Gateway unavailable")
  const result = await response.json()
  if (!result.id || result.amount !== (body as { amount: number }).amount || result.currency !== "INR")
    throw Error("Gateway mismatch")
  return result.id as string
}
