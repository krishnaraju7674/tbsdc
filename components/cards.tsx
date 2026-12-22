import { site } from "@/config/site"
import { CalendarDays, Fuel, Users, Settings2, ArrowRight } from "lucide-react"
import Link from "next/link"
import { Button } from "./ui/button"
import { Gallery } from "./gallery"
import { type Car, halfDayRate, dayRate, rupees, type Trip, tripLink } from "@/lib/fleet"

export function Specs({ car }: { car: Car }) {
  const year = site.fleet.find((vehicle) => vehicle.slug === car.slug)?.modelYear
  if (!year && !car.fuel && !car.seats && !car.transmission)
    return <p className="text-sm text-secondary">Ask us about vehicle specifications</p>
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-2 text-[13px] text-secondary font-medium [&>span]:flex [&>span]:items-center [&>span]:gap-1.5">
      {year && (
        <span>
          <CalendarDays size={16} />
          Model year {year}
        </span>
      )}
      {car.fuel && (
        <span>
          <Fuel size={16} />
          {car.fuel}
        </span>
      )}
      {car.seats && (
        <span>
          <Users size={16} />
          {car.seats} seats
        </span>
      )}
      {car.transmission && (
        <span>
          <Settings2 size={16} />
          {car.transmission}
        </span>
      )}
    </div>
  )
}
export function CardGrid({ cars, trip = {} }: { cars: Car[]; trip?: Trip }) {
  if (!cars.length)
    return (
      <p className="panel">
        No cars to show here.{" "}
        <Link href="/contact" className="link">
          Ask our team
        </Link>
      </p>
    )
  return (
    <div
      className={
        cars.length === 4 ? "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5" : "grid-cars"
      }
    >
      {cars.map((c) => {
        const href = tripLink("/cars/" + c.slug, trip),
          half = halfDayRate(c),
          rate = dayRate(c, trip.start)
        return (
          <article
            key={c.id}
            className="relative group rounded-2xl overflow-hidden border border-black/[.09] transition-shadow hover:shadow-lg bg-white flex flex-col"
          >
            <Gallery {...c} card />
            <div className="p-5 flex flex-col flex-1">
              <h3 className="mb-2.5 text-[21px]">{c.name}</h3>
              <Specs car={c} />
              <div className="mt-auto pt-5">
                <div className="pt-4 border-t flex items-center justify-between gap-2">
                  <div className="text-sm">
                    {half !== null && rate !== null ? (
                      <div className="grid gap-1">
                        <span>
                          <strong>{rupees(half)}</strong> / 12 h
                        </span>
                        <span>
                          <strong>{rupees(rate)}</strong> / 24 h
                        </span>
                      </div>
                    ) : (
                      <>
                        <span className="text-xs block text-secondary">
                          {c.sample ? "Sample car · " : ""}
                          {trip.start ? "First 24 hours" : "Per 24 hours"}
                        </span>
                        <span className="font-bold text-base">
                          {rate === null
                            ? "Price on request"
                            : (!trip.start && c.weekend !== null ? "From " : "") + rupees(rate)}
                        </span>
                      </>
                    )}
                  </div>
                  <Button asChild>
                    <Link href={href} prefetch={false} className="after:absolute after:inset-0">
                      View car <ArrowRight size={16} />
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </article>
        )
      })}
    </div>
  )
}
