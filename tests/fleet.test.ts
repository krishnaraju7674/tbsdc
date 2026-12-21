import { describe, expect, it } from "vitest"
import { samples } from "../db/samples"
import {
  carForm,
  dayRate,
  enquiry,
  localNow,
  matchingCars,
  readFilters,
  rupees,
  tripSchema,
  tripLink,
} from "../lib/fleet"

const draft = {
  ...samples[0],
  weekday: "1500.50",
  weekend: "2000",
  weekendDays: ["6", "0"],
  deposit: "0",
}
describe("Administrator-defined 24-hour prices with synthetic test values", () => {
  it("converts rupees into paise and distinguishes a zero deposit from no policy", () => {
    const car = carForm.parse(draft)
    expect(car.weekday).toBe(150050)
    expect(car.deposit).toBe(0)
    expect(carForm.parse({ ...draft, deposit: "" }).deposit).toBeNull()
    expect(rupees(150050)).toContain("1,500.50")
  })
  it("matches the pickup day even near midnight in India", () => {
    const c = carForm.parse(draft)
    expect(dayRate(c, "2026-12-25T23:59")).toBe(150050)
    expect(dayRate(c, "2026-12-26T00:00")).toBe(200000)
    expect(dayRate(c, "2026-12-27T23:59")).toBe(200000)
    expect(dayRate(c, "2026-12-28T00:00")).toBe(150050)
    expect(dayRate({ ...c, weekendDays: [5] }, "2026-12-25")).toBe(200000)
    expect(dayRate(samples[0])).toBeNull()
    expect(dayRate({ ...c, weekend: 1000 })).toBe(1000)
    expect(() => dayRate(c, "2026-02-31")).toThrow()
  })
  it("rejects malformed prices, missing rules and unsafe slugs", () => {
    for (const invalid of [
      { weekday: "0" },
      { weekend: "20.001" },
      { weekendDays: [] },
      { weekendDays: ["7"] },
      { deposit: "-2" },
      { slug: "../admin" },
      { seats: 0 },
      { weekend: "" },
    ]) {
      expect(carForm.safeParse({ ...draft, ...invalid }).success).toBe(false)
    }
  })
  it("keeps unknown rates at the end and filters on the selected day", () => {
    const priced = [
      samples[0],
      { ...samples[1], weekday: 400, weekend: 100, weekendDays: [5] },
      { ...samples[2], weekday: 250 },
    ]
    expect(matchingCars(priced, { sort: "high" }).map((c) => c.weekday)).toEqual([250, 400, null])
    expect(matchingCars(priced, { max: "2", start: "2026-12-25T11:00" })).toEqual([priced[1]])
    expect(matchingCars(priced, { max: "2", start: "2026-12-26T11:00" })).toHaveLength(0)
  })
})
describe("Trip and search inputs", () => {
  const trip = { start: "2099-01-11T11:30", end: "2099-01-12T14:00" }
  it("uses IST, validates times and keeps them in the enquiry", () => {
    expect(localNow(new Date("2026-12-31T18:30:00Z"))).toBe("2027-01-01T00:00")
    expect(tripSchema.safeParse(trip).success).toBe(true)
    expect(tripLink("/cars", trip)).toContain("end=2099")
    expect(enquiry("Test Car", trip)).toMatch(/Test Car.*11 Jan.*12 Jan.*IST/)
  })
  it("rejects invalid ranges and untrusted queries", () => {
    for (const q of [
      { start: trip.start },
      { ...trip, start: trip.end },
      { ...trip, end: "2022-01-11T02:00" },
      { ...trip, start: "2099-02-30T00:10" },
      { ...trip, start: "2099-01-01T30:10" },
      { area: "elsewhere" },
      { fuel: ["CNG", "Petrol"] },
      { max: "-1" },
      { q: "a".repeat(71) },
    ]) {
      expect(readFilters(q).success).toBe(false)
    }
  })
  it("combines seats, name, category, fuel and gearbox", () => {
    expect(
      matchingCars(samples, {
        category: "SUV",
        seats: "5",
        fuel: "Diesel",
        transmission: "Automatic",
        q: "creTA",
      }),
    ).toEqual([samples[1]])
  })
})
