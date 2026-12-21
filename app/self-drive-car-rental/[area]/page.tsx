import { notFound } from "next/navigation"
import Link from "next/link"
import { content, pathOf } from "@/lib/content"
import { pageMeta } from "@/lib/meta"
import { ArticleText, Areas } from "@/components/guides"
import { Questions } from "@/components/structured"
import { pickup, directions, primary } from "@/config/site"
import { CardGrid } from "@/components/cards"
import { SearchBar } from "@/components/search"
import { fleet } from "@/lib/inventory"
import { config } from "@/lib/reservations"
import { rupees } from "@/lib/fleet"
export const dynamic = "force-dynamic"
type Props = { params: Promise<{ area: string }> }
async function load({ params }: Props) {
  const { area } = await params
  return (await content("area")).find((p) => p.slug === area) ?? notFound()
}
export async function generateMetadata(props: Props) {
  const p = await load(props)
  return pageMeta("Self-drive car rental near " + p.title, p.summary, pathOf(p))
}
export default async function Area(props: Props) {
  const p = await load(props)
  const [cars, r] = await Promise.all([fleet(), config()])
  const rate = r?.deliveryKm
  return (
    <div className="pb-12">
      <section className="wrap pt-10 break-words">
        <p className="kicker">Pickup in {pickup}</p>
        <h1>Self-drive cars near {p.title}</h1>
        <p className="max-w-2xl mt-4 mb-7">{p.summary}</p>
        <SearchBar compact />
        <div className="grid md:grid-cols-[1.4fr_1fr] items-start gap-6 my-10">
          <ArticleText body={p.body} />
          <aside className="bg-tint rounded-2xl p-6">
            <h2 className="text-2xl">Pickup & delivery</h2>
            <a className="link" href={directions}>
              View the Nagaram pickup pin ↗
            </a>
            <p>
              {rate != null && process.env.MAPS_SERVER_KEY
                ? "Delivery " +
                  rupees(rate) +
                  " per km. " +
                  (p.distance
                    ? "Estimated " + rupees(rate * p.distance) + " for " + p.distance + " km. "
                    : "") +
                  "Check the address at checkout for the actual charge."
                : "Contact our team to confirm delivery and fees for your address."}
            </p>
          </aside>
        </div>
        <div className="flex justify-between mb-5 gap-3">
          <h2>Cars at the Nagaram pickup point</h2>
          <Link className="link shrink-0" href="/cars">
            All cars →
          </Link>
        </div>
        <CardGrid cars={cars.filter((c) => c.branch === primary.id).slice(0, 3)} />
        {p.question && p.answer && (
          <section className="mt-10">
            <Questions items={[[p.question, p.answer]]} />
            <h2 className="text-2xl">{p.question}</h2>
            <p className="mt-3">{p.answer}</p>
          </section>
        )}
      </section>
      <Areas />
    </div>
  )
}
