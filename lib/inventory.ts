import "server-only"
import { cache } from "react"
import { and, desc, eq, asc } from "drizzle-orm"
import { database } from "@/db/connection"
import { cars } from "@/db/schema"
import { ownerFleet } from "@/db/owner-fleet"
import { catalogueOnly, storageHost } from "./env"
import { site, branches } from "@/config/site"
import type { Car } from "./fleet"
export function resolvePhotos(car: Car) {
  return {
    ...car,
    images: car.images.map((key) =>
      key.startsWith("/fleet/")
        ? key
        : storageHost + "/storage/v1/object/public/" + site.bucket + "/" + key,
    ),
  }
}
export const fleet = cache(async (): Promise<Car[]> => {
  if (catalogueOnly) return ownerFleet
  return (
    await database()
      .select()
      .from(cars)
      .where(and(eq(cars.published, true), eq(cars.sample, false)))
      .orderBy(desc(cars.featured), asc(cars.name))
  )
    .filter((c) => branches.some((b) => b.id === c.branch))
    .map(resolvePhotos)
})
