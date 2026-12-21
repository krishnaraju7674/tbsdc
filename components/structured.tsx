import { site, directions } from "@/config/site"
import { contacts, origin } from "@/lib/env"
import { dayRate, type Car } from "@/lib/fleet"

export function Structured({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c"),
      }}
    />
  )
}
export function RentalSchema() {
  return (
    <Structured
      data={{
        "@type": "AutoRental",
        name: site.name,
        url: origin.href,
        image: new URL(site.hero, origin).href,
        telephone: contacts.call ? "+" + contacts.call : undefined,
        hasMap: directions,
        geo: {
          "@type": "GeoCoordinates",
          latitude: site.pickupMap.latitude,
          longitude: site.pickupMap.longitude,
        },
        address: {
          "@type": "PostalAddress",
          streetAddress: site.locality,
          addressLocality: site.district,
          addressRegion: site.state,
          postalCode: site.postcode,
          addressCountry: site.country,
        },
        openingHours: "Mo-Su 00:00-23:59",
      }}
    />
  )
}
export function Questions({ items }: { items: readonly (readonly [string, string])[] }) {
  return (
    <Structured
      data={{
        "@type": "FAQPage",
        mainEntity: items.map(([name, text]) => ({
          "@type": "Question",
          name,
          acceptedAnswer: { "@type": "Answer", text },
        })),
      }}
    />
  )
}
export function ProductSchema({ car }: { car: Car }) {
  const rate = dayRate(car)
  return (
    <Structured
      data={{
        "@type": "Product",
        name: car.name,
        description:
          car.category + " · " + car.seats + " seats · " + car.fuel + " · " + car.transmission,
        color: car.colour,
        image: car.images.map((img) => new URL(img, origin).href),
        offers:
          rate && !car.sample
            ? {
                "@type": "Offer",
                url: new URL("/cars/" + car.slug, origin).href,
                priceCurrency: site.currency,
                price: rate / 100,
                businessFunction: "http://purl.org/goodrelations/v1#LeaseOut",
                description: "Starting rate per 24 hours",
              }
            : undefined,
      }}
    />
  )
}
