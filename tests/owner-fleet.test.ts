import { expect, it } from "vitest"
import sharp from "sharp"
import { ownerFleet } from "../db/owner-fleet"
import { dayRate, matchingCars } from "../lib/fleet"
it("shows four vehicles with owner rates and privacy-filtered web assets", async () => {
  expect(ownerFleet.map((c) => [c.name, dayRate(c)])).toEqual([
    ["Mahindra Thar", 220000],
    ["Maruti Suzuki Baleno", 130000],
    ["Toyota Glanza", 130000],
    ["Maruti Suzuki Swift", 130000],
  ])
  expect(matchingCars(ownerFleet, { max: "1300" })).toHaveLength(3)
  const files = ownerFleet.flatMap((c) => c.images)
  expect(new Set(files).size).toBe(10)
  for (const file of files) {
    expect(file).toMatch(/^\/fleet\/verified-[a-z-]+\.webp$/)
    const meta = await sharp("public" + file).metadata()
    expect(meta.exif).toBeUndefined()
    expect(meta.xmp).toBeUndefined()
  }
})
