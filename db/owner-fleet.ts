import { site, primary } from "../config/site"
import type { Car } from "../lib/fleet"
export const ownerFleet: Car[] = site.fleet.map((c, i) => ({
  id: "bd4a0188-4586-4aaa-87ab-b5ef48d2110" + i,
  branch: primary.id,
  name: c.name,
  slug: c.slug,
  category: c.category,
  colour: c.colour,
  seats: c.seats,
  fuel: c.fuel,
  transmission: c.transmission,
  featured: true,
  published: false,
  sample: false,
  weekday: c.daily * 100,
  weekend: null,
  weekendDays: [],
  deposit: null,
  images: c.photos.map((key) => "/fleet/verified-" + key + ".webp"),
}))
