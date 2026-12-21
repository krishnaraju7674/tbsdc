import { it, vi, expect } from "vitest"
import { btree_gist } from "@electric-sql/pglite/contrib/btree_gist"
import { PGlite } from "@electric-sql/pglite"
import { drizzle } from "drizzle-orm/pglite"
import { migrate } from "drizzle-orm/pglite/migrator"
import { leads, cars } from "../db/schema"
import { samples } from "../db/samples"
import { matchingCars, tripLink, enquiry, readFilters } from "../lib/fleet"
import { submitLead, updateLead } from "../app/attach-car/actions"
import { primary } from "../config/site"
const pg = new PGlite({ extensions: { btree_gist } })
const db = drizzle(pg)
let phone = "",
  admin = false
vi.mock("@/db/connection", () => ({ database: () => db }))
vi.mock("@/lib/customer", () => ({ verifiedPhone: () => phone }))
vi.mock("@/lib/admin", () => ({
  requireAdmin: () => {
    if (!admin) throw Error("denied")
  },
}))
vi.mock("next/navigation", () => ({
  redirect: (s: string) => {
    throw Error(s)
  },
}))
vi.mock("../config/site", async (importOriginal) => {
  const s = await importOriginal<typeof import("../config/site")>()
  return {
    ...s,
    branches: [s.primary, { ...s.primary, id: "test", city: "Test", area: "Fixture pickup" }],
  }
})
it("isolates city inventories and carries the selected branch through links and enquiries", () => {
  const other = { ...samples[0], branch: "test" }
  const list = [...samples, other]
  const filters = readFilters({ area: "Fixture pickup" }).data!
  expect(matchingCars(list, {})).toEqual(samples)
  expect(matchingCars(list, filters)).toEqual([other])
  expect(tripLink("/cars", filters)).toContain("Fixture+pickup")
  expect(enquiry(other.name, filters)).toContain("Fixture pickup")
})
it("requires a verified phone and consent, deduplicates retries and guards admin writes", async () => {
  try {
    await migrate(db, { migrationsFolder: "db/migrations" })
    const form = new FormData()
    for (const [key, value] of Object.entries({
      id: crypto.randomUUID(),
      name: "Test Owner",
      phone: "spoof",
      branch: primary.id,
      model: "Test Model",
      year: "2021",
    }))
      form.set(key, value)
    expect(await submitLead("", form)).toMatch(/Verify/)
    phone = "910000000000"
    expect(await submitLead("", form)).toMatch(/Check/)
    form.set("consent", "on")
    form.set("branch", "unknown")
    expect(await submitLead("", form)).toMatch(/Check/)
    form.set("branch", primary.id)
    expect(await submitLead("", form)).toBe("saved")
    expect(await submitLead("", form)).toBe("saved")
    const rows = await db.select().from(leads)
    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({ phone, status: "new" })
    form.set("status", "contacted")
    await expect(updateLead(form)).rejects.toThrow("denied")
    admin = true
    await expect(updateLead(form)).rejects.toThrow("/admin/owners")
    expect((await db.select().from(leads))[0].status).toBe("contacted")
    expect(await db.select().from(cars)).toHaveLength(0)
  } finally {
    await pg.close()
  }
}, 60000)
