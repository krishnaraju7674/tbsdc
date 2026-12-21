import Link from "next/link"
import { notFound } from "next/navigation"
import { and, eq } from "drizzle-orm"
import { z } from "zod"
import { database } from "@/db/connection"
import { cars } from "@/db/schema"
import { slots } from "@/db/rental"
import { authClient } from "@/lib/admin"
import { ready } from "@/lib/payments"
import { dateLabel, rupees } from "@/lib/fleet"
import { local } from "@/lib/rental"
import { Pay } from "./pay"
import { EnquirySelection } from "@/components/header"
export const metadata = { title: "Booking status", robots: { index: false } }
export default async function Status({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!ready || !z.uuid().safeParse(id).success) notFound()
  const {
    data: { user },
  } = await (await authClient()).auth.getUser()
  if (!user) notFound()
  const [row] = await database()
    .select({ s: slots, name: cars.name })
    .from(slots)
    .innerJoin(cars, eq(slots.car, cars.id))
    .where(and(eq(slots.id, id), eq(slots.customer, user.id)))
  if (!row?.s.details || !row.s.expires || !row.s.orderId) notFound()
  const { s, name } = row,
    trip = { area: s.details?.area, start: local(s.start), end: local(s.end) }
  const status = s.status === "hold" && s.expires! <= new Date() ? "expired" : s.status
  return (
    <section className="wrap page">
      <EnquirySelection car={name} trip={trip} />
      <div className="panel mx-auto max-w-xl space-y-4">
        <p className="kicker">
          {name} · {trip.area}
        </p>
        <h1 className="text-3xl">
          {status === "hold"
            ? "Complete payment"
            : status === "confirmed"
              ? "Booking confirmed"
              : "Booking " + status}
        </h1>
        <p>
          {dateLabel(trip.start)} – {dateLabel(trip.end)} IST
        </p>
        <h2>{rupees(s.details!.price.total)}</h2>
        <p className="text-xs break-all">Reference {id}</p>
        <Link className="link" href="/account">
          My trips and invoices
        </Link>
        {status === "hold" && (
          <Pay
            order={s.orderId!}
            amount={s.details!.price.total}
            expires={+s.expires!}
            publicKey={process.env.RAZORPAY_KEY_ID!}
          />
        )}
        {status === "expired" && (
          <p>
            This hold has expired. If your account was debited, contact us with your reference before
            trying again.
          </p>
        )}
      </div>
    </section>
  )
}
