import Link from "next/link"
import { SlidersHorizontal } from "lucide-react"
import { CardGrid } from "@/components/cards"
import { SearchBar } from "@/components/search"
import { EnquirySelection } from "@/components/header"
import { Button } from "@/components/ui/button"
import { site } from "@/config/site"
import { fleet } from "@/lib/inventory"
import { type Params, readFilters, matchingCars, fuels, gears, categories, tripLink } from "@/lib/fleet"
import { pageMeta } from "@/lib/meta"
export const metadata = pageMeta(
  "Browse our cars",
  "Compare self-drive cars in " + site.city + " by body type, seats, fuel, gearbox and daily rate.",
  "/cars",
)

export default async function Cars({ searchParams }: { searchParams: Promise<Params> }) {
  const filters = readFilters(await searchParams)
  const f = filters.data ?? {}
  const cars = await fleet()
  const result = matchingCars(cars, f)
  const seats = [...new Set(cars.map((c) => c.seats))].sort((a, b) => a - b)
  return (
    <div className="wrap page">
      <EnquirySelection trip={f} />
      <h1 className="mb-6">Our cars</h1>
      <SearchBar initial={f} key={JSON.stringify(f)} compact />
      {!filters.success ? (
        <p role="alert" className="mt-4 text-red-700">
          Check your dates and filters. Showing all cars.
        </p>
      ) : (
        f.start && (
          <p className="mt-4 text-sm">
            Times are in IST. Contact us to confirm availability.{" "}
            <Link className="link" href="/cars">
              Clear dates
            </Link>
          </p>
        )
      )}
      <form action="/cars" method="get" className="mt-6 mb-7">
        {f.start && (
          <>
            <input type="hidden" name="start" value={f.start} />
            <input type="hidden" name="end" value={f.end} />
          </>
        )}
        <div className="flex gap-2 flex-wrap">
          <input
            className="field min-w-36 flex-1"
            name="q"
            aria-label="Search by car name"
            type="search"
            maxLength={70}
            placeholder="Search by car name"
            defaultValue={f.q}
          />
          <select
            name="sort"
            className="field w-auto text-sm"
            aria-label="Sort order"
            defaultValue={f.sort}
          >
            <option value="featured">Featured first</option>
            <option value="low">Price · low to high</option>
            <option value="high">Price · high to low</option>
            <option value="name">Name · A to Z</option>
          </select>
          <Button>
            <SlidersHorizontal size={17} />
            Apply filters
          </Button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mt-2">
          {(
            [
              ["category", "All types", categories],
              ["seats", "All seats", seats],
              ["fuel", "All fuels", fuels],
              ["transmission", "Transmission", gears],
            ] as const
          ).map(([k, label, values]) => (
            <select className="field text-sm" name={k} key={k} aria-label={label} defaultValue={f[k]}>
              <option value="">{label}</option>
              {values.map((v) => (
                <option value={v} key={v}>
                  {v}
                  {k === "seats" ? " seats" : ""}
                </option>
              ))}
            </select>
          ))}
          <input
            className="field text-sm col-span-2 md:col-span-1"
            type="number"
            min="1"
            max="9999999"
            aria-label="Maximum price per 24 hours"
            placeholder="Max ₹ / 24 hours"
            name="max"
            defaultValue={f.max}
          />
        </div>
      </form>
      <div className="flex justify-between items-center mb-3">
        <h2 className="text-2xl">
          {result.length} {result.length === 1 ? "car" : "cars"}
        </h2>
        <Link href={tripLink("/cars", f)} className="link">
          Reset filters
        </Link>
      </div>
      {result.length ? (
        <CardGrid cars={result} trip={f} />
      ) : (
        <p className="panel">
          No cars match these filters. {f.max && "Only cars with a published rate can match a budget."}{" "}
          Try a broader search.
        </p>
      )}
    </div>
  )
}
