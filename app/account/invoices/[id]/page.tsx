import { notFound } from "next/navigation"
import { and, eq } from "drizzle-orm"
import { z } from "zod"
import { database } from "@/db/connection"
import { cars } from "@/db/schema"
import { slots } from "@/db/rental"
import { customer } from "@/lib/customer"
import { local } from "@/lib/rental"
import { dateLabel, rupees } from "@/lib/fleet"
import { site } from "@/config/site"
import { Print } from "../../login"
export const metadata = { title: "Booking invoice", robots: { index: false } }
export default async function Invoice({ params }: { params: Promise<{ id: string }> }) {
  const owner = await customer(),
    { id } = await params
  if (!owner || !z.uuid().safeParse(id).success) notFound()
  const [row] = await database()
    .select({ s: slots, name: cars.name })
    .from(slots)
    .innerJoin(cars, eq(cars.id, slots.car))
    .where(and(eq(slots.id, id), eq(slots.customer, owner)))
  if (!row?.s.payment || !row.s.details) notFound()
  const { s, name } = row,
    p = row.s.details.price
  return (
    <article className="wrap page space-y-5 break-words">
      <p className="kicker">
        {site.name} · {s.details?.area ?? site.locality}
      </p>
      <h1>Booking invoice</h1>
      <p>
        {id} · {s.status.replaceAll("_", " ")}
      </p>
      <p>
        {s.driver} · {name}
        <br />
        {dateLabel(local(s.start))} – {dateLabel(local(s.end))} IST
      </p>
      <dl className="panel max-w-xl">
        {Object.entries({
          "Base rental": p.rental,
          "Additional hours": p.hours,
          "Distance plan": p.plan,
          "Damage pass": p.damage,
          Delivery: p.delivery,
          Discount: -p.discount,
          "Paid online": p.total,
        }).map(([key, value]) => (
          <div className="flex justify-between border-b py-2 last:font-bold" key={key}>
            <dt>{key}</dt>
            <dd>{rupees(value)}</dd>
          </div>
        ))}
      </dl>
      <p>Payment {s.payment}</p>
      <p>
        Separate charges recorded · Extension {rupees(Number(s.log?.extensionDue || 0))} · Return{" "}
        {rupees(Number(s.log?.returnDue || 0))}
      </p>
      {s.refundId && (
        <p>
          Refund requested · {rupees(s.refundAmount || 0)} · {s.refundId}
        </p>
      )}
      <Print />
    </article>
  )
}
