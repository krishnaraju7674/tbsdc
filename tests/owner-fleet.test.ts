import { expect, it } from "vitest"
import sharp from "sharp"
import { ownerFleet } from "../db/owner-fleet"
import { dayRate, halfDayRate, matchingCars } from "../lib/fleet"
it("shows four vehicles with owner rates and privacy-filtered web assets", async () => {
  expect(ownerFleet.map((c) => [c.name, halfDayRate(c), dayRate(c)])).toEqual([
    ["Mahindra Thar", 250000, 350000],
    ["Maruti Suzuki Baleno", 120000, 220000],
    ["Toyota Glanza", 120000, 220000],
    ["Maruti Suzuki Swift", 120000, 220000],
  ])
  expect(matchingCars(ownerFleet, { max: "2200" })).toHaveLength(3)
  const files = ownerFleet.flatMap((c) => c.images)
  expect(new Set(files).size).toBe(10)
  for (const file of files) {
    expect(file).toMatch(/^\/fleet\/verified-[a-z-]+\.webp$/)
    const meta = await sharp("public" + file).metadata()
    expect(meta.exif).toBeUndefined()
    expect(meta.xmp).toBeUndefined()
  }
})
