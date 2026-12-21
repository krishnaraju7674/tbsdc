import { validTrip, type Trip } from "./trip"
export { type Trip, localNow, enquiry, dateLabel } from "./trip"
import { z } from "zod"
import { site, pickup, branches } from "../config/site"

export const categories = ["Hatchback", "SUV", "Sedan", "MUV"] as const
export const fuels = ["Petrol", "Diesel", "CNG", "Electric", "Hybrid"] as const
export const gears = ["Manual", "Automatic"] as const
export const days = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const
export const slug = z
  .string()
  .max(80)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens.")
const money = z
  .string()
  .trim()
  .regex(/^(?:0|[1-9]\d{0,6})(?:\.\d{1,2})?$/, "Use rupees with up to two decimals.")
  .transform((s) => Math.round(Number(s) * 100))
const optionalRate = z.union([z.literal("").transform(() => null), money.pipe(z.number().positive())])
export const carForm = z
  .object({
    name: z.string().trim().min(2).max(70),
    slug,
    branch: z.string().refine((id) => branches.some((b) => b.id === id)),
    category: z.enum(categories),
    fuel: z.enum(fuels),
    transmission: z.enum(gears),
    seats: z.coerce.number().int().min(2).max(20),
    colour: z.string().trim().min(2).max(30),
    weekday: optionalRate,
    weekend: optionalRate,
    deposit: z.union([z.literal("").transform(() => null), money]),
    weekendDays: z
      .array(z.coerce.number().int().min(0).max(6))
      .max(6)
      .transform((v) => Array.from(new Set(v))),
    featured: z.boolean(),
    published: z.boolean(),
  })
  .refine(
    (v) =>
      (v.weekend === null && v.weekendDays.length === 0) ||
      (v.weekday !== null && v.weekend !== null && v.weekendDays.length > 0),
    "Set both rates and select weekend days, or leave the weekend fields empty.",
  )
type Vehicle = z.output<typeof carForm>
type Unconfirmed = "seats" | "fuel" | "transmission" | "colour"
export type Car = Omit<Vehicle, Unconfirmed> & { [K in Unconfirmed]: Vehicle[K] | null } & {
  id: string
  images: string[]
  sample: boolean
}
export function specifications(car: Car) {
  return [car.seats && car.seats + " seats", car.transmission, car.fuel].filter(Boolean).join(" · ")
}
export const rupees = (paise: number) =>
  new Intl.NumberFormat("en-IN", {
    currency: site.currency,
    style: "currency",
    minimumFractionDigits: paise % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(paise / 100)
export function halfDayRate(car: Pick<Car, "slug" | "sample">) {
  const entry = site.fleet.find((c) => c.slug === car.slug)
  return entry && !car.sample && !site.onlineBooking ? entry.halfDay * 100 : null
}
export function dayRate(car: Pick<Car, "weekday" | "weekend" | "weekendDays">, date?: string) {
  if (car.weekday === null) return null
  if (car.weekend === null) return car.weekday
  if (!date) return Math.min(car.weekday, car.weekend)
  // Trip strings are local wall-clock times in the rental city, independent of browser timezone.
  const d = date.slice(0, 10)
  if (!z.iso.date().safeParse(d).success) throw new Error("Invalid date")
  return car.weekendDays.includes(new Date(d + "T00:00Z").getUTCDay()) ? car.weekend : car.weekday
}
export type Params = Record<string, string | string[] | undefined>
const time = z
  .string()
  .regex(/^\d{4}-\d\d-\d\dT\d\d:\d\d$/)
  .pipe(z.iso.datetime({ local: true, precision: -1 }))
const tripFields = {
  area: z
    .string()
    .refine((area) => branches.some((b) => b.area === area))
    .optional(),
  start: time.optional(),
  end: time.optional(),
}
export const tripSchema = z
  .object(tripFields)
  .refine(validTrip, "Select a future pickup and a later return.")
export const fleetQuery = z
  .object({
    ...tripFields,
    q: z.string().trim().max(70).optional(),
    category: z.enum(categories).optional(),
    fuel: z.enum(fuels).optional(),
    transmission: z.enum(gears).optional(),
    seats: z
      .string()
      .regex(/^([2-9]|1\d|20)$/)
      .optional(),
    max: z
      .string()
      .regex(/^[1-9]\d{0,6}$/)
      .optional(),
    sort: z.enum(["featured", "low", "high", "name"]).optional(),
  })
  .refine(validTrip, "Select a future pickup and a later return.")
export type Filters = z.infer<typeof fleetQuery>
export const readFilters = (raw: Params) =>
  fleetQuery.safeParse(Object.fromEntries(Object.entries(raw).filter(([, v]) => v !== "")))
export function matchingCars(cars: Car[], f: Filters) {
  const filtered = cars.filter((c) => {
    const price = dayRate(c, f.start)
    return (
      branches.some((b) => b.id === c.branch && b.area === (f.area ?? pickup)) &&
      (!f.q || c.name.toLowerCase().includes(f.q.toLowerCase())) &&
      (!f.category || c.category === f.category) &&
      (!f.fuel || c.fuel === f.fuel) &&
      (!f.transmission || c.transmission === f.transmission) &&
      (!f.seats || c.seats === Number(f.seats)) &&
      (!f.max || (price !== null && price <= Number(f.max) * 100))
    )
  })
  return filtered.sort((a, b) => {
    if (f.sort === "name") return a.name.localeCompare(b.name)
    if (!f.sort || f.sort === "featured") return Number(b.featured) - Number(a.featured)
    const left = dayRate(a, f.start),
      right = dayRate(b, f.start)
    if (left === null || right === null) return Number(left === null) - Number(right === null)
    return (f.sort === "high" ? -1 : 1) * (left - right)
  })
}
export function tripLink(path: string, trip: Trip) {
  if (!trip.start || !trip.end)
    return trip.area && trip.area !== pickup
      ? path + "?" + new URLSearchParams({ area: trip.area })
      : path
  return (
    path + "?" + new URLSearchParams({ start: trip.start, end: trip.end, area: trip.area ?? pickup })
  )
}
