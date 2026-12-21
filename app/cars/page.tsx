import { FleetBrowser } from "@/components/fleet-browser"
import { site } from "@/config/site"
import { fleet } from "@/lib/inventory"
import { available } from "@/lib/reservations"
import { type Params, readFilters } from "@/lib/fleet"
import { pageMeta } from "@/lib/meta"

export const metadata = pageMeta(
  "Browse our cars",
  "Compare self-drive cars in " + site.city + " by body type, seats, fuel, gearbox and daily rate.",
  "/cars",
)

export default async function Cars({ searchParams }: { searchParams: Promise<Params> }) {
  const filters = readFilters(await searchParams)
  const initial = filters.data ?? {}
  return (
    <FleetBrowser
      key={JSON.stringify(initial)}
      cars={await available(await fleet(), initial)}
      initial={initial}
      invalid={!filters.success}
    />
  )
}
