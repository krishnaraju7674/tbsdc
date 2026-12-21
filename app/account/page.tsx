import Link from "next/link"
import { and, desc, eq, isNotNull, sql } from "drizzle-orm"
import { database } from "@/db/connection"
import { cars } from "@/db/schema"
import { slots } from "@/db/rental"
import { extensions, reviews } from "@/db/community"
import { customer } from "@/lib/customer"
import { customerReady } from "@/lib/env"
import { local } from "@/lib/rental"
import { dateLabel, rupees } from "@/lib/fleet"
import { Button } from "@/components/ui/button"
import { Login } from "./login"
import { changeTrip, logout } from "./actions"
export const dynamic = "force-dynamic"
export const metadata = { title: "My trips", robots: { index: false } }
const date = (d: Date) => dateLabel(local(d))
export default async function Account({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const owner = await customer()
  if (!owner)
    return (
      <section className="wrap page grid md:grid-cols-2 gap-8 items-center">
        <div className="space-y-5">
          <p className="kicker">Booking access</p>
          <h1>My trips</h1>
          <p>
            Use the number from checkout to see your trips, download invoices or request a later return.
          </p>
          <Link className="link" href="/cars">
            Browse cars →
          </Link>
        </div>
        <Login ready={customerReady} />
      </section>
    )
  const rows = await database()
    .select({
      s: slots,
      name: cars.name,
      x: extensions,
      review: reviews.booking,
      now: sql`extract(epoch from now())*1000`.mapWith(Number),
    })
    .from(slots)
    .innerJoin(cars, eq(cars.id, slots.car))
    .leftJoin(extensions, eq(extensions.booking, slots.id))
    .leftJoin(reviews, eq(reviews.booking, slots.id))
    .where(and(eq(slots.customer, owner), isNotNull(slots.orderId)))
    .orderBy(desc(slots.start))
  const { notice } = await searchParams
  return (
    <section className="wrap page space-y-5">
      <form action={logout} className="flex justify-between">
        <h1>My trips</h1>
        <button className="link">Sign out</button>
      </form>
      {notice && (
        <p role="status">
          {notice === "saved"
            ? "Changes saved."
            : "Unable to save. Check the booking status, details and date availability."}
        </p>
      )}
      {!rows.length && (
        <Link className="link" href="/cars">
          Find your first car →
        </Link>
      )}
      {rows.map(({ s, name, x, review, now }) => {
        const status = s.status === "hold" && Number(s.expires) <= now ? "expired" : s.status
        return (
          <article key={s.id} className="panel space-y-4">
            <p className="kicker">{status.replaceAll("_", " ")}</p>
            <h2>{name}</h2>
            <p>{s.details?.area}</p>
            <p>
              {date(s.start)} – {date(s.end)} IST
            </p>
            <p className="text-sm break-all">{s.id}</p>
            {status === "hold" && (
              <Link className="link" href={"/book/" + s.id}>
                Resume payment
              </Link>
            )}
            {s.payment && (
              <Link className="link" href={"/account/invoices/" + s.id}>
                View invoice →
              </Link>
            )}
            {["confirmed", "out"].includes(status) && +s.end > now && (
              <form action={changeTrip} className="space-y-3">
                <input type="hidden" name="booking" value={s.id} />
                {x && +x.original === +s.end && (
                  <p>
                    Extension to {date(x.requested)} IST · {x.status}
                  </p>
                )}
                {x?.status === "quoted" && +x.original === +s.end && x.amount !== null ? (
                  <>
                    <input type="hidden" name="amount" value={x.amount} />
                    <input type="hidden" name="end" value={local(x.requested)} />
                    <Button name="op" value="accept">
                      Accept {rupees(x.amount)} extra · pay in person
                    </Button>
                  </>
                ) : (
                  <>
                    <label className="label">
                      Later return (IST)
                      <input
                        className="field max-w-sm"
                        type="datetime-local"
                        min={local(new Date(+s.end + 60000))}
                        name="end"
                        required
                      />
                    </label>
                    <Button name="op" value="request">
                      Request extension quote
                    </Button>
                    <p className="text-sm">
                      Your original return time applies until you accept a quote.
                    </p>
                  </>
                )}
              </form>
            )}
            {status === "confirmed" && +s.start > now && (
              <details>
                <summary className="cursor-pointer py-3">Cancel booking</summary>
                <form action={changeTrip} className="space-y-3">
                  <input type="hidden" name="booking" value={s.id} />
                  <label className="block">
                    <input type="checkbox" required name="consent" /> Release my car immediately. Staff
                    will review any refund.
                  </label>
                  <Button name="op" value="cancel">
                    Confirm cancellation
                  </Button>
                </form>
              </details>
            )}
            {status === "returned" &&
              s.payment &&
              (review ? (
                <p>Review received</p>
              ) : (
                <form className="space-y-3" action={changeTrip}>
                  <input type="hidden" name="booking" value={s.id} />
                  <label className="label">
                    Rate your trip
                    <select name="stars" className="field" required defaultValue="">
                      <option value="" disabled>
                        Select stars
                      </option>
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>
                          {n} / 5
                        </option>
                      ))}
                    </select>
                  </label>
                  <textarea
                    aria-label="Trip review"
                    className="field"
                    placeholder="Tell us about your trip. Leave out personal details."
                    minLength={5}
                    maxLength={800}
                    required
                    name="body"
                  />
                  <label className="block">
                    <input name="consent" type="checkbox" required /> Allow public display after
                    moderation
                  </label>
                  <Button name="op" value="review">
                    Submit review
                  </Button>
                </form>
              ))}
          </article>
        )
      })}
    </section>
  )
}
