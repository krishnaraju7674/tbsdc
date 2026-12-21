import { site } from "@/config/site"
import { pageMeta } from "@/lib/meta"
import { Button } from "@/components/ui/button"
import Link from "next/link"
export const metadata = pageMeta(
  "Rental offers",
  "Check current offers for self-drive rentals from " + site.locality + ".",
  "/offers",
)
export default function Offers() {
  return (
    <div className="wrap page">
      <h1>Rental offers</h1>
      <div className="bg-tint p-7 rounded-2xl my-7">
        {site.offers.length ? (
          site.offers.map((o) => (
            <section className="py-3" key={o.title}>
              <h2>{o.title}</h2>
              <p className="mt-3">{o.description}</p>
            </section>
          ))
        ) : (
          <>
            <h2 className="text-2xl">No current offers</h2>
            <p className="mt-3">Check back here for new deals or share your travel dates for a quote.</p>
          </>
        )}
        <Button asChild className="mt-6">
          <Link href="/cars">Explore cars</Link>
        </Button>
      </div>
    </div>
  )
}
