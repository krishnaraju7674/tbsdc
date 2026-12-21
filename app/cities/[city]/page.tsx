import { notFound } from "next/navigation"
import { branches } from "@/config/site"
import { pageMeta } from "@/lib/meta"
import { fleet } from "@/lib/inventory"
import { CardGrid } from "@/components/cards"
import { SearchBar } from "@/components/search"
import { EnquirySelection } from "@/components/header"
type Props = { params: Promise<{ city: string }> }
export const dynamic = "force-dynamic"
async function load({ params }: Props) {
  const { city } = await params
  return branches.find((b) => b.id === city) ?? notFound()
}
export async function generateMetadata(props: Props) {
  const b = await load(props)
  return pageMeta(
    "Self-drive cars in " + b.city,
    "Choose pickup and return dates, compare cars and check availability from " + b.area + ".",
    "/cities/" + b.id,
  )
}
export default async function City(props: Props) {
  const b = await load(props)
  const trip = { area: b.area }
  return (
    <section className="wrap page space-y-6">
      <EnquirySelection trip={trip} />
      <p className="kicker">Pickup location</p>
      <h1>Self-drive cars in {b.city}</h1>
      <a className="link" href={b.map.url}>
        {b.area} · Get directions ↗
      </a>
      <SearchBar compact initial={trip} />
      <h2>Cars at this location</h2>
      <CardGrid cars={(await fleet()).filter((c) => c.branch === b.id)} trip={trip} />
    </section>
  )
}
