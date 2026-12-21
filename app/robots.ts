import type { MetadataRoute } from "next"
import { demo, origin } from "@/lib/env"
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", disallow: ["/admin", "/api/", "/account", "/book/"] },
    sitemap: demo ? undefined : new URL("/sitemap.xml", origin).href,
  }
}
