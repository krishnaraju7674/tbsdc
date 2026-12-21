import { it, vi, expect } from "vitest"
import { btree_gist } from "@electric-sql/pglite/contrib/btree_gist"
import { PGlite } from "@electric-sql/pglite"
import { drizzle } from "drizzle-orm/pglite"
import { migrate } from "drizzle-orm/pglite/migrator"
import { eq } from "drizzle-orm"
import { slots } from "../db/rental"
import { extensions, messages, reviews } from "../db/community"
import { cars } from "../db/schema"
import { samples } from "../db/samples"
import { instant } from "../lib/rental"
import { changeTrip } from "../app/account/actions"
import { sendConfirmation } from "../lib/sms"
const pg = new PGlite({ extensions: { btree_gist } })
const db = drizzle(pg)
const owner = crypto.randomUUID()
let active = crypto.randomUUID()
vi.mock("@/db/connection", () => ({ database: () => db }))
vi.mock("@/lib/customer", () => ({ customer: () => active }))
vi.mock("@/lib/admin", () => ({}))
vi.mock("@/lib/env", () => ({ demo: false }))
vi.mock("next/navigation", () => ({
  redirect: (s: string) => {
    throw Error(s)
  },
}))
it("restricts edits to the owner, blocks stale extensions, moderates reviews and claims SMS once", async () => {
  try {
    await migrate(db, { migrationsFolder: "db/migrations" })
    await db.insert(cars).values(samples)
    const booking = crypto.randomUUID(),
      car = samples[0].id
    await db
      .insert(slots)
      .values({
        id: booking,
        car,
        start: instant("2099-01-01T09:00"),
        end: instant("2099-01-02T09:00"),
        until: instant("2099-01-02T09:30"),
        status: "confirmed",
        payment: "mock",
        phone: "910000000000",
        customer: owner,
        details: JSON.parse('{"rules":{"buffer":30,"tiers":[]},"price":{"total":1000}}'),
      })
    const act = (op: string, fields: Record<string, string>, ok = false) => {
      const f = new FormData()
      for (const [k, v] of Object.entries({ booking, op, ...fields })) f.set(k, v)
      return expect(changeTrip(f)).rejects.toThrow(ok ? "notice=saved" : "notice=error")
    }
    await act("cancel", { consent: "on" })
    active = owner
    await act("cancel", {})
    const review = { body: "test only", stars: "5", consent: "on" }
    await act("review", review)
    const end = "2099-01-02T12:00"
    await act("request", { end }, true)
    await db.update(extensions).set({ status: "quoted", amount: 100 })
    await act("accept", { end, amount: "0" })
    await db
      .insert(slots)
      .values({
        car,
        status: "service",
        start: instant("2099-01-02T12:15"),
        end: instant("2099-01-02T13:00"),
        until: instant("2099-01-02T13:30"),
      })
    await act("accept", { end, amount: "100" })
    await db.delete(slots).where(eq(slots.status, "service"))
    await act("accept", { end, amount: "100" }, true)
    await act("accept", { end, amount: "100" })
    expect((await db.select().from(slots))[0].log?.extensionDue).toBe(100)
    await db.insert(messages).values({ booking })
    for (const [key, value] of Object.entries({
      BOOKING_SMS_ENABLED: "true",
      BOOKING_SMS_TEMPLATE: "{car} {return}",
      TWILIO_ACCOUNT_SID: "AC" + "a".repeat(32),
      TWILIO_MESSAGING_SERVICE_SID: "MG" + "a".repeat(32),
      TWILIO_AUTH_TOKEN: "mock",
    }))
      vi.stubEnv(key, value)
    const send = vi.fn(async () => Response.json({ sid: "mock" }))
    vi.stubGlobal("fetch", send)
    await Promise.all([sendConfirmation(booking), sendConfirmation(booking)])
    expect(send).toHaveBeenCalledTimes(1)
    expect((await db.select().from(messages))[0].status).toBe("accepted")
    await act("cancel", { consent: "on" }, true)
    expect((await db.select().from(slots))[0].status).toBe("cancelled")
    await db.update(slots).set({ status: "returned" })
    await act("review", review, true)
    await act("review", review)
    expect((await db.select().from(reviews))[0].published).toBe(false)
  } finally {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
    await pg.close()
  }
}, 60000)
vi.mock("server-only", () => ({}))
