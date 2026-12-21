import Link from "next/link"
import { site } from "@/config/site"
import { ArrowRight, MapPin, Star } from "lucide-react"
import { content, pathOf, publicReviews } from "@/lib/content"
export function ArticleText({ body }: { body: string }) {
  return (
    <div className="space-y-6">
      {body.split(/\n\s*\n/).map((block, i) => {
        const [heading, ...lines] = block.split("\n")
        return (
          <div key={i}>
            {lines.length > 0 && <h2 className="text-xl mb-2">{heading}</h2>}
            <p className="whitespace-pre-line">{lines.length ? lines.join("\n") : heading}</p>
          </div>
        )
      })}
    </div>
  )
}
export async function Areas() {
  const areas = await content("area")
  return areas.length ? (
    <section className="wrap mt-12">
      <h2>Plan your drive by area</h2>
      <div className="flex flex-wrap gap-2 mt-5">
        {areas.map((p) => (
          <Link key={p.slug} href={pathOf(p)} className="link border rounded-full px-4 hover:bg-tint">
            <MapPin size={15} />
            {p.title}
          </Link>
        ))}
      </div>
    </section>
  ) : null
}
export async function Reviews() {
  const rows = await publicReviews()
  if (!site.onlineBooking && !rows.length) return null
  return (
    <section className="wrap mt-12">
      <h2>Customer reviews</h2>
      {rows.length ? (
        <div className="grid-cars mt-5">
          {rows.map((r, i) => (
            <blockquote key={i} className="panel break-words">
              <div className="flex items-center gap-1 text-primary mb-3">
                <Star size={18} fill="currentColor" />
                {r.stars}/5 · Verified rental
              </div>
              {r.body}
            </blockquote>
          ))}
        </div>
      ) : (
        <p className="mt-3">
          No reviews published yet. Completed a rental?{" "}
          <Link className="link" href="/account">
            Review your trip <ArrowRight size={16} />
          </Link>
        </p>
      )}
    </section>
  )
}
