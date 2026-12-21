import { z } from "zod"
import { dayRate, type Car } from "./fleet"
const n = z.number().int().min(0).max(10000000)
export const rules = z.object({
  buffer: n,
  grace: n,
  hour: n,
  late: n,
  extraKm: n,
  pass: n.nullable(),
  deliveryKm: n.nullable(),
  plans: z.object({ "120": n, "300": n, unlimited: n }),
  tiers: z.array(z.object({ hours: n, percent: n.max(100) })),
})
export type Rules = z.infer<typeof rules>
export const options = z.object({
  plan: z.enum(["120", "300", "unlimited"]),
  damage: z.boolean(),
  delivery: z.boolean(),
  address: z.string().trim().max(300),
  coupon: z.string().trim().toUpperCase().max(30),
})
export type Options = z.infer<typeof options>
export const instant = (s: string) => new Date(s + ":00+05:30")
export const local = (d: Date) => new Date(+d + 19800000).toISOString().slice(0, 16)
export const overlaps = (a: number, b: number, c: number, d: number) => a < d && c < b
export function quote(
  car: Car,
  r: Rules,
  start: Date,
  end: Date,
  o: Options,
  percent = 0,
  distance = 0,
) {
  const minutes = (+end - +start) / 60000
  if (!(minutes > 0 && minutes <= 525600) || !car.weekday || car.deposit === null)
    throw Error("Invalid trip or missing rates")
  const days = Math.max(1, Math.floor(minutes / 1440))
  let rental = 0
  for (let i = 0; i < days; i++) rental += dayRate(car, local(new Date(+start + i * 86400000)))!
  const hours = Math.max(0, Math.ceil((minutes - days * 1440 - r.grace) / 60)) * r.hour
  if (
    (o.damage && r.pass === null) ||
    (o.delivery && (r.deliveryKm === null || !distance || !o.address))
  )
    throw Error("Unavailable add-on")
  const plan = r.plans[o.plan] * days,
    damage = o.damage ? r.pass! : 0,
    delivery = o.delivery ? r.deliveryKm! * distance : 0
  const subtotal = rental + hours + plan + damage + delivery,
    discount = Math.floor((subtotal * percent) / 100)
  const total = subtotal - discount
  if (total < 100 || total > 2147483647) throw Error("Invalid total")
  return {
    days,
    rental,
    hours,
    plan,
    damage,
    delivery,
    discount,
    total,
    deposit: car.deposit,
    included: o.plan === "unlimited" ? null : Number(o.plan) * days,
  }
}
export function returnFees(r: Rules, km: number, included: number | null, lateMinutes: number) {
  return (
    Math.max(0, km - (included ?? km)) * r.extraKm +
    Math.max(0, Math.ceil((lateMinutes - r.grace) / 60)) * r.late
  )
}
export function refund(r: Rules, total: number, hours: number) {
  const tier = [...r.tiers].sort((a, b) => b.hours - a.hours).find((t) => hours >= t.hours)
  return tier ? Math.floor((total * tier.percent) / 100) : null
}
