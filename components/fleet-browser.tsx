"use client"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { RotateCcw, Search } from "lucide-react"
import { CardGrid } from "@/components/cards"
import { SearchBar } from "@/components/search"
import { EnquirySelection } from "@/components/header"
import { Button } from "@/components/ui/button"
import {
  type Car,
  type Filters,
  matchingCars,
  fuels,
  gears,
  categories,
  tripLink,
  readFilters,
} from "@/lib/fleet"

function filterUrl(filters: Filters) {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) {
    if (value && !(key === "sort" && value === "featured")) query.set(key, value)
  }
  return query.size ? "/cars?" + query : "/cars"
}

type Props = { cars: Car[]; initial: Filters; invalid: boolean }

export function FleetBrowser({ cars, initial, invalid }: Props) {
  const params = useSearchParams()
  // Back navigation can restore a newer URL than the server's cached page props.
  const [filters, setFilters] = useState(() =>
    invalid ? initial : (readFilters(Object.fromEntries(params)).data ?? initial),
  )
  const [showError, setShowError] = useState(invalid)
  const seats = [...new Set(cars.map((c) => c.seats).filter((v) => v !== null))].sort((a, b) => a - b)
  const { start, end, area, ...choices } = filters
  const results = matchingCars(cars, { ...filters, q: filters.q?.trim() })

  function apply(next: Filters) {
    setFilters(next)
    setShowError(false)
    // Keep the page shareable without a network round-trip or a history entry per keystroke.
    window.history.replaceState(null, "", filterUrl(next))
  }

  return (
    <div className="wrap page">
      <EnquirySelection trip={filters} />
      <h1 className="mb-6">Our cars</h1>
      <SearchBar initial={filters} compact />
      {showError ? (
        <p role="alert" className="mt-4 text-red-700">
          Check your dates and filters. Showing all cars.
        </p>
      ) : (
        start && (
          <p className="mt-4 text-sm">
            Times are in IST. Availability is checked again before payment.{" "}
            <a className="link" href={filterUrl({ ...choices, area })}>
              Clear dates
            </a>
          </p>
        )
      )}
      <form action="/cars" method="get" className="mt-6 mb-5" onSubmit={(e) => e.preventDefault()}>
        {start && (
          <>
            <input type="hidden" name="start" value={start} />
            <input type="hidden" name="end" value={end} />
          </>
        )}
        <div className="flex gap-2 flex-wrap">
          <label className="relative min-w-36 flex-1">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary"
              size={18}
              aria-hidden="true"
            />
            <input
              className="field pl-10"
              name="q"
              aria-label="Search by car name"
              type="search"
              maxLength={70}
              placeholder="Find a car"
              value={filters.q ?? ""}
              onChange={(e) => apply({ ...filters, q: e.target.value || undefined })}
            />
          </label>
          <select
            name="sort"
            className="field w-auto text-sm"
            aria-label="Sort order"
            value={filters.sort ?? "featured"}
            onChange={(e) => apply({ ...filters, sort: e.target.value as Filters["sort"] })}
          >
            <option value="featured">Featured first</option>
            <option value="low">Price · low to high</option>
            <option value="high">Price · high to low</option>
            <option value="name">Name · A to Z</option>
          </select>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mt-2">
          {(
            [
              ["category", "All types", categories],
              ["seats", "All seats", seats],
              ["fuel", "All fuels", fuels],
              ["transmission", "Transmission", gears],
            ] as const
          ).map(([key, label, values]) => (
            <select
              className="field text-sm"
              key={key}
              name={key}
              aria-label={label}
              value={filters[key] ?? ""}
              onChange={(e) => apply({ ...filters, [key]: e.target.value || undefined })}
            >
              <option value="">{label}</option>
              {values.map((v) => (
                <option value={v} key={v}>
                  {v}
                  {key === "seats" ? " seats" : ""}
                </option>
              ))}
            </select>
          ))}
          <input
            className="field text-sm col-span-2 md:col-span-1"
            type="text"
            inputMode="numeric"
            maxLength={7}
            aria-label="Maximum price per 24 hours"
            placeholder="Max ₹ / 24 hours"
            name="max"
            value={filters.max ?? ""}
            onChange={(e) => {
              const max = e.target.value
              if (!max || /^[1-9]\d{0,6}$/.test(max)) apply({ ...filters, max: max || undefined })
            }}
          />
        </div>
        <noscript>
          <Button className="mt-2">Apply filters</Button>
        </noscript>
      </form>
      <div className="flex justify-between items-center mb-3">
        <h2 aria-live="polite" aria-atomic="true" className="text-2xl">
          {results.length} {results.length === 1 ? "car" : "cars"}
        </h2>
        <a
          href={tripLink("/cars", filters)}
          className="link"
          onClick={(e) => {
            e.preventDefault()
            apply({ start, end, area })
          }}
        >
          <RotateCcw size={15} />
          Reset filters
        </a>
      </div>
      {results.length ? (
        <CardGrid cars={results} trip={filters} />
      ) : (
        <p className="panel">
          No cars match these filters.{" "}
          {filters.max && "Only cars with a published rate can match a budget."} Try a broader search.
        </p>
      )}
    </div>
  )
}
