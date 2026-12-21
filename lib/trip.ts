import { site, pickup } from "../config/site"
export type Trip = { start?: string; end?: string; area?: string }
export function localNow(date = new Date()) {
  const parts = new Intl.DateTimeFormat("sv-SE", {
    timeZone: site.timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date)
  return parts.replace(" ", "T")
}
export function validTrip(v: Trip) {
  return (!v.start && !v.end) || Boolean(v.start && v.end && v.start >= localNow() && v.start < v.end)
}
export function dateLabel(v: string) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(v + "Z"))
}
export function enquiry(car: string | undefined, trip: Trip) {
  return (
    "Hi " +
    site.brand +
    "! I'd like to enquire about " +
    (car || "a self-drive car") +
    " from " +
    (trip.area ?? pickup) +
    (trip.start && trip.end
      ? " from " + dateLabel(trip.start) + " to " + dateLabel(trip.end) + " IST"
      : "") +
    ". Please confirm availability and the rental price."
  )
}
