import { notFound } from "next/navigation"
import { ProductSchema } from "@/components/structured"
import Link from "next/link"
import { ChevronLeft } from "lucide-react"
import { Gallery } from "@/components/gallery"
import { Specs } from "@/components/cards"
import { SearchBar } from "@/components/search"
import { ContactButtons, EnquirySelection } from "@/components/header"
import { contacts, demo } from "@/lib/env"
import { fleet } from "@/lib/inventory"
import { available, calendar } from "@/lib/reservations"
import { Availability } from "@/components/availability"
import { Button } from "@/components/ui/button"
import { localNow } from "@/lib/trip"
import {
  type Params,
  slug,
  halfDayRate,
  dayRate,
  rupees,
  days,
  dateLabel,
  tripLink,
  tripSchema,
} from "@/lib/fleet"
import { site, branchFor } from "@/config/site"
import { pageMeta } from "@/lib/meta"
type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Params> }
async function getCar(params: Props["params"]) {
  const id = slug.safeParse((await params).slug)
  if (!id.success) notFound()
  const car = (await fleet()).find((c) => c.slug === id.data)
  if (!car) notFound()
  return car
}
export async function generateMetadata({ params }: Props) {
  const c = await getCar(params)
  return pageMeta(
    c.name + " rental in " + branchFor(c.branch).city,
    "Explore the " +
      c.name +
      ", a " +
      c.category +
      " in " +
      branchFor(c.branch).area +
      ". View specifications and enquire for your dates.",
    "/cars/" + c.slug,
  )
}
export default async function Details({ params, searchParams }: Props) {
  const c = await getCar(params)
  const query = await searchParams
  const result = tripSchema.safeParse(query)
  const branch = branchFor(c.branch)
  const phone = site.fleet.find((car) => car.slug === c.slug)?.bookingContact
  const bookingContacts = phone ? { call: phone, whatsapp: phone } : contacts
  if (query.area && query.area !== branch.area) notFound()
  const trip = { ...result.data, area: branch.area }
  const half = halfDayRate(c)
  const rate = dayRate(c, trip.start)
  const free = (await available([c], trip)).length > 0
  const paramsForBooking = new URLSearchParams({ car: c.slug, ...trip })
  const money = (value: number | null) => (value === null ? "Ask for a quote" : rupees(value))
  return (
    <div className="wrap pb-14 pt-5">
      <EnquirySelection car={c.name} trip={trip} />
      <ProductSchema car={c} />
      <Link className="link mb-3" href={tripLink("/cars", trip)}>
        <ChevronLeft size={18} />
        All cars
      </Link>
      <div className="grid lg:grid-cols-[1.3fr_1fr] gap-6 lg:gap-10 items-start">
        <div>
          <Gallery {...c} />
          {c.sample && (
            <p className="text-xs mt-3">
              Sample car · Illustrations and specifications are for preview only.
            </p>
          )}
        </div>
        <section>
          <p className="kicker">{[c.colour, c.category].filter(Boolean).join(" · ")}</p>
          <h1 className="mb-4 text-4xl">{c.name}</h1>
          <a className="link" href={branch.map.url}>
            {branch.area} · Directions ↗
          </a>
          <Specs car={c} />
          <div className="panel mt-6">
            {half !== null && rate !== null ? (
              <div className="grid grid-cols-2 divide-x text-center">
                {[
                  [12, half],
                  [24, rate],
                ].map(([hours, price]) => (
                  <div key={hours}>
                    <p className="text-sm">{hours} hours</p>
                    <h2 className="text-2xl my-1">{rupees(price)}</h2>
                  </div>
                ))}
              </div>
            ) : (
              <>
                <p className="text-sm">{trip.start ? "First 24 hours" : "Rate per 24 hours"}</p>
                <h2 className="my-1 text-3xl">
                  {rate === null
                    ? "Price on request"
                    : (!trip.start && c.weekend !== null ? "From " : "") + rupees(rate)}
                </h2>
              </>
            )}
            <dl className="mt-5 text-sm grid gap-3 [&>div]:flex [&>div]:justify-between [&_dd]:font-semibold [&>div]:gap-3">
              {half === null && (
                <div>
                  <dt>{c.weekend === null ? "Daily rate" : "Weekdays"}</dt>
                  <dd>{money(c.weekday)}</dd>
                </div>
              )}
              {c.weekend !== null && (
                <div>
                  <dt>{c.weekendDays.map((n) => days[n].slice(0, 3)).join(", ")}</dt>
                  <dd>{money(c.weekend)}</dd>
                </div>
              )}
              <div>
                <dt>Security deposit</dt>
                <dd>
                  {c.deposit === null
                    ? "Please confirm"
                    : c.deposit === 0
                      ? "Zero deposit"
                      : rupees(c.deposit)}
                </dd>
              </div>
            </dl>
            <div className="my-5 border-t pt-4 text-sm">
              {trip.start && trip.end ? (
                <p>
                  {dateLabel(trip.start)} – {dateLabel(trip.end)} IST
                </p>
              ) : (
                <a href="#dates" className="link">
                  Add your trip dates
                </a>
              )}
              {!free ? (
                <p role="alert">Unavailable for these dates. Choose another time.</p>
              ) : site.onlineBooking ? (
                <Button asChild className="w-full mt-3">
                  <Link href={"/book?" + paramsForBooking}>{demo ? "Preview booking" : "Book now"}</Link>
                </Button>
              ) : (
                <p className="mt-3 font-semibold">Book by WhatsApp or phone</p>
              )}
            </div>
            <ContactButtons numbers={bookingContacts} car={c.name} trip={trip} className="flex-wrap" />
          </div>
        </section>
      </div>
      <section id="dates" className="mt-10">
        <h2 className="mb-4">Your trip</h2>
        {!result.success && (
          <p role="alert" className="mb-4 text-red-700">
            These dates are invalid or have passed. Please select new times.
          </p>
        )}
        <SearchBar initial={trip} key={JSON.stringify(trip)} compact path={"/cars/" + c.slug} />
        {site.onlineBooking && (
          <Availability today={localNow().slice(0, 10)} blocks={await calendar(c.id)} preview={demo} />
        )}
        <p className="mt-3 text-sm">
          Applying dates updates the rate and WhatsApp enquiry. It does not reserve the car.
        </p>
        <Link className="link" href="/pricing">
          Kilometre plans and optional extras →
        </Link>
      </section>
    </div>
  )
}
