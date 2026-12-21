import { branchFor } from "@/config/site"
import Link from "next/link"
import { notFound } from "next/navigation"
import { fleet } from "@/lib/inventory"
import { config } from "@/lib/reservations"
import { type Params, tripSchema, slug, tripLink } from "@/lib/fleet"
import { ready } from "@/lib/payments"
import { EnquirySelection, ContactButtons } from "@/components/header"
import { contacts } from "@/lib/env"
import { Booking } from "./booking"
export const metadata = {
  title: "Book a self-drive car",
  description: "Choose your dates and plan, verify the driver and pay securely.",
  robots: { index: false },
}
export default async function Book({ searchParams }: { searchParams: Promise<Params> }) {
  const raw = await searchParams
  if (!raw.car)
    return (
      <section className="wrap page">
        <h1>Choose a car first</h1>
        <Link href="/cars" className="link">
          Browse cars →
        </Link>
      </section>
    )
  const car = (await fleet()).find((c) => c.slug === slug.safeParse(raw.car).data)
  if (!car) notFound()
  const area = branchFor(car.branch).area
  if (raw.area && raw.area !== area) notFound()
  const trip = { ...tripSchema.safeParse(raw).data, area }
  const r = await config()
  return (
    <section className="wrap page">
      <EnquirySelection trip={trip} car={car.name} />
      <Link className="link" href={tripLink("/cars/" + car.slug, trip)}>
        ← {car.name}
      </Link>
      <h1 className="mb-6">Book your trip</h1>
      <Booking
        car={car}
        trip={trip}
        enabled={ready && !!r && !!car.weekday && car.deposit !== null}
        pass={!r || r.pass !== null}
        delivery={!r || (!!process.env.MAPS_SERVER_KEY && r.deliveryKm !== null)}
      />
      <div className="mt-6 max-w-sm">
        <ContactButtons numbers={contacts} car={car.name} trip={trip} />
      </div>
    </section>
  )
}
