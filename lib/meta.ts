import type { Metadata } from "next"
import { site } from "@/config/site"

export function socialMetadata(path: string, title: string, description?: string): Metadata {
  const url = new URL(path, site.productionUrl)
  const images = [
    {
      url: new URL(site.hero, site.productionUrl),
      alt: "Illustrative car in " + site.city,
      width: 2172,
      height: 724,
    },
  ]
  return {
    openGraph: {
      url,
      title,
      description,
      images,
      siteName: site.name,
      type: "website",
      locale: "en_IN",
    },
    twitter: { card: "summary_large_image", title, description, images },
  }
}
export function pageMeta(title: string, description: string, path: string): Metadata {
  return {
    title,
    description,
    alternates: { canonical: new URL(path, site.productionUrl) },
    ...socialMetadata(path, title + " | " + site.name, description),
  }
}
