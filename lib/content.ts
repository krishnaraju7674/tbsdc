import "server-only"
import { cache } from "react"
import { eq, desc, and } from "drizzle-orm"
import { database } from "@/db/connection"
import { pages, reviews } from "@/db/community"
import { slots } from "@/db/rental"
import { guides } from "@/config/guides"
import { demo } from "./env"
export type Guide = typeof pages.$inferInsert
export const content = cache(async (kind: Guide["kind"]): Promise<Guide[]> => {
  if (demo) return guides.filter((p) => p.kind === kind)
  return database()
    .select()
    .from(pages)
    .where(and(eq(pages.published, true), eq(pages.kind, kind)))
    .orderBy(desc(pages.updated))
})
export const pathOf = (p: Guide) => (p.kind === "area" ? "/self-drive-car-rental/" : "/blog/") + p.slug
export const publicReviews = cache(async () => {
  if (demo) return []
  return database()
    .select({ stars: reviews.stars, body: reviews.body })
    .from(reviews)
    .innerJoin(slots, eq(slots.id, reviews.booking))
    .where(and(eq(reviews.published, true), eq(slots.status, "returned")))
    .orderBy(desc(reviews.created))
    .limit(6)
})
