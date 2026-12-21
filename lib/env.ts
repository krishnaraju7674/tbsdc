import "server-only"
import { site } from "../config/site"
import { z } from "zod"
const digits = z.string().regex(/^[1-9]\d{7,14}$/)
const contact = (v?: string) => (v ? digits.parse(v.replace(/^\+/, "")) : "")
export const contacts = {
  call: contact(process.env.CALL_NUMBER || site.mainContact),
  whatsapp: contact(process.env.WHATSAPP_NUMBER || site.mainContact),
}
export const demo =
  process.env.DEMO_MODE === "true" ||
  (!process.env.DEMO_MODE && !process.env.DATABASE_URL && !process.env.VERCEL)
export const catalogueOnly = demo || (!site.onlineBooking && !process.env.DATABASE_URL)
export const origin = new URL(
  process.env.SITE_URL ||
    (process.env.VERCEL_URL ? "https://" + process.env.VERCEL_URL : "http://localhost:3000"),
)
export const storageHost = process.env.SUPABASE_URL || ""
export const customerReady = Boolean(
  site.onlineBooking &&
  !demo &&
  process.env.DATABASE_URL &&
  storageHost &&
  process.env.SUPABASE_PUBLISHABLE_KEY,
)
export const adminIds = (process.env.ADMIN_USER_IDS || "")
  .split(",")
  .map((v) => v.trim())
  .filter(Boolean)
  .map((id) => z.uuid().parse(id))
export const adminReady = Boolean(
  !demo &&
  process.env.DATABASE_URL &&
  storageHost &&
  process.env.SUPABASE_PUBLISHABLE_KEY &&
  adminIds.length,
)
