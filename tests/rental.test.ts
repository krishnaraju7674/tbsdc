import { test, expect } from "vitest"
import { samples } from "../db/samples"
import { quote, instant, overlaps, returnFees, refund } from "../lib/rental"
import { paymentEvent } from "../lib/webhook"
import { createHmac } from "node:crypto"
const r = {
  hour: 100,
  late: 200,
  grace: 15,
  buffer: 30,
  extraKm: 10,
  pass: 300,
  deliveryKm: 40,
  plans: { 120: 0, 300: 100, unlimited: 500 },
  tiers: [
    { hours: 6, percent: 50 },
    { hours: 12, percent: 100 },
  ],
}
const car = { ...samples[0], weekday: 10000, weekend: 20000, weekendDays: [6], deposit: 0 }
const opts = { plan: "300", coupon: "TEST", damage: true, delivery: true, address: "Test" } as const
test("IST weekend, hourly grace, distance and discounts", () => {
  const price = quote(car, r, instant("2026-12-25T23:00"), instant("2026-12-28T00:16"), opts, 10, 5)
  expect(price).toMatchObject({
    days: 2,
    rental: 30000,
    hours: 200,
    delivery: 200,
    plan: 200,
    damage: 300,
    total: 27810,
    included: 600,
  })
  expect(quote(car, r, instant("2026-12-25T10:00"), instant("2026-12-26T10:15"), opts, 0, 1).hours).toBe(
    0,
  )
  expect(returnFees(r, 610, 600, 16)).toBe(300)
  expect(returnFees(r, 610, null, 15)).toBe(0)
  expect(refund(r, 100, 12)).toBe(100)
  expect(refund(r, 100, 6)).toBe(50)
  expect(refund(r, 100, 1)).toBeNull()
})
test("half open ranges with cleaning", () => {
  expect(overlaps(0, 90, 89, 120)).toBe(true)
  expect(overlaps(0, 90, 90, 120)).toBe(false)
  expect(overlaps(10, 20, 5, 30)).toBe(true)
})
test("only authentic captured payments", () => {
  const raw = Buffer.from(
    JSON.stringify({
      event: "payment.captured",
      payload: {
        payment: {
          entity: {
            id: "pay_test",
            order_id: "order_test",
            amount: 100,
            status: "captured",
            currency: "INR",
          },
        },
      },
    }),
  )
  const hash = createHmac("sha256", "test").update(raw).digest("hex")
  expect(paymentEvent(raw, hash, "test")?.amount).toBe(100)
  expect(() => paymentEvent(raw, hash, "different")).toThrow()
  expect(() => paymentEvent(Buffer.concat([raw, Buffer.from(" ")]), hash, "test")).toThrow()
})
