import type { MetadataRoute } from "next"
import { demo, origin } from "@/lib/env"
import { navigation, site, branches } from "@/config/site"
import { fleet } from "@/lib/inventory"
import { content, pathOf } from "@/lib/content"
export const dynamic = "force-dynamic"
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (demo) return []
  const paths = [
    "/attach-car",
    ...branches.map((b) => "/cities/" + b.id),
    ...navigation.map(([, path]) => String(path)).filter((path) => path !== "/account"),
    ...(await content("area")).map(pathOf),
    ...(await content("post")).map(pathOf),
    ...Object.entries(site.policies)
      .filter(([, p]) => p.body)
      .map(([key]) => "/policies/" + key),
    ...(await fleet()).map((c) => "/cars/" + c.slug),
  ]
  return paths.map((path) => ({ url: new URL(path, origin).href }))
}
