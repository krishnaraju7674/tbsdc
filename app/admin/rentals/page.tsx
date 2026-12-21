import Link from "next/link"
import { desc, eq } from "drizzle-orm"
import { database } from "@/db/connection"
import { cars } from "@/db/schema"
import { coupons, events, slots } from "@/db/rental"
import { requireAdmin } from "@/lib/admin"
import { expire, config } from "@/lib/reservations"
import { rupees, dateLabel, type Params } from "@/lib/fleet"
import { local } from "@/lib/rental"
import { Availability } from "@/components/availability"
import { Button } from "@/components/ui/button"
import { manage } from "./actions"
export const metadata = { title: "Rental operations", robots: { index: false } }
function Field({
  name,
  label,
  value,
  type = "number",
  optional = false,
}: {
  name: string
  label: string
  value?: number | null
  type?: string
  optional?: boolean
}) {
  return (
    <label className="label">
      {label}
      <input
        className="field"
        type={type}
        name={name}
        required={!optional}
        min={type === "number" ? 0 : undefined}
        step={type === "number" ? ".01" : undefined}
        defaultValue={value ?? ""}
      />
    </label>
  )
}
export default async function Admin({ searchParams }: { searchParams: Promise<Params> }) {
  await requireAdmin()
  const query = await searchParams
  await expire()
  const db = database(),
    r = await config()
  const list = await db.select().from(cars)
  const selected = list.find((c) => c.id === query.car) ?? list[0]
  const all = await db.select().from(slots).orderBy(desc(slots.start))
  const review = await db.select().from(events).where(eq(events.result, "review"))
  const today = local(new Date()).slice(0, 10)
  const rows = all.filter((s) => s.status !== "expired")
  const active = rows.filter((s) => ["out", "confirmed"].includes(s.status))
  return (
    <div className="wrap page space-y-6">
      <Link href="/admin" className="link">
        ← Fleet & rates
      </Link>
      <h1>Rental operations</h1>
      {query.error && (
        <p role="alert" className="text-red-700">
          Action failed. Check dates, conflicts, files and payment state. Reconcile pending refunds
          before retrying.
        </p>
      )}
      <div className="panel">
        Today · {active.filter((s) => local(s.start).startsWith(today)).length} pickups ·{" "}
        {active.filter((s) => local(s.end).startsWith(today)).length} returns ·{" "}
        {rows.filter((s) => s.status === "hold" || (s.status === "confirmed" && !s.approved)).length}{" "}
        pending · Gross captured{" "}
        {rupees(rows.reduce((v, s) => v + (s.payment ? s.details!.price.total : 0), 0))}
      </div>
      {review.map((e) => (
        <p key={e.id} className="panel">
          Payment needs reconciliation · {e.payment} · {e.orderId} · {rupees(e.amount)}
        </p>
      ))}
      <details className="panel">
        <summary>Pricing rules · enter amounts in rupees</summary>
        <form action={manage} className="grid sm:grid-cols-3 gap-4 mt-5">
          <Field name="buffer" label="Cleaning minutes" value={r?.buffer} />
          <Field name="grace" label="Grace minutes" value={r?.grace} />
          {(["hour", "late", "extraKm", "pass", "deliveryKm"] as const).map((k, i) => (
            <Field
              key={k}
              name={k}
              label={
                [
                  "Extra hour",
                  "Late hour",
                  "Extra km",
                  "Damage pass (optional)",
                  "Delivery per km (optional)",
                ][i]
              }
              optional={i > 2}
              value={r?.[k] != null ? r[k] / 100 : undefined}
            />
          ))}
          {(["120", "300", "unlimited"] as const).map((k) => (
            <Field
              key={k}
              name={k}
              label={k + " plan per day"}
              value={r ? r.plans[k] / 100 : undefined}
            />
          ))}
          <label className="label sm:col-span-3">
            Cancellation tiers · JSON array of objects with hours and percent. Use [] for manual review.
            <textarea className="field" name="tiers" defaultValue={JSON.stringify(r?.tiers ?? [])} />
          </label>
          <Button name="op" value="rules">
            Save rules
          </Button>
        </form>
      </details>
      <details className="panel">
        <summary>Coupons</summary>
        {(await db.select().from(coupons)).map((c) => (
          <p key={c.code}>
            {c.code} · {c.percent}% until {dateLabel(local(c.expires))}
          </p>
        ))}
        <form action={manage} className="grid sm:grid-cols-3 gap-4 mt-4">
          <Field type="text" name="code" label="Code (reuse to edit)" />
          <Field name="percent" label="Discount %" />
          <Field name="expires" label="Expires IST" type="datetime-local" />
          <Button name="op" value="coupon">
            Save coupon
          </Button>
        </form>
      </details>
      {selected && (
        <section className="panel">
          <form className="flex gap-3">
            <select className="field" name="car" defaultValue={selected.id}>
              {list.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} · {c.slug}
                </option>
              ))}
            </select>
            <Button>View calendar</Button>
          </form>
          <Availability
            key={selected.id}
            today={today}
            preview={false}
            blocks={rows
              .filter(
                (s) =>
                  s.car === selected.id &&
                  ["confirmed", "out", "returned", "service", "hold"].includes(s.status),
              )
              .map((s) => [local(s.start), local(s.until)])}
          />
          <form action={manage} className="flex gap-3 items-end flex-wrap mt-4">
            <input type="hidden" name="car" value={selected.id} />
            <Field name="start" label="Start IST" type="datetime-local" />
            <Field name="end" label="End IST" type="datetime-local" />
            <Button name="op" value="service">
              Block for service
            </Button>
          </form>
        </section>
      )}
      <h2>Bookings & service</h2>
      {rows.map((s) => {
        const file = (key: string, label: string) => (
          <a
            className="link mr-4"
            href={"/admin/files/" + s.id + "/" + key}
            target="_blank"
            rel="noreferrer"
          >
            {label}
          </a>
        )
        const action = (op: string, label: string, children?: React.ReactNode) => (
          <form action={manage} className="flex flex-wrap items-end gap-4 my-3">
            <input name="id" type="hidden" value={s.id} />
            {children}
            <Button name="op" value={op}>
              {label}
            </Button>
          </form>
        )
        return (
          <details className="panel break-words" key={s.id}>
            <summary>
              {list.find((c) => c.id === s.car)?.name} · {s.status} · {dateLabel(local(s.start))} –{" "}
              {dateLabel(local(s.end))}
            </summary>
            <p>
              {s.id} · {s.details?.area} · {s.driver} {s.phone}
            </p>
            {s.status === "service" && action("release", "Remove service block")}
            {s.details && (
              <>
                <p>
                  {s.details.options.plan} km · {s.details.options.damage ? "Damage pass" : ""}{" "}
                  {s.details.options.delivery ? s.details.options.address : ""} ·{" "}
                  {rupees(s.details.price.total)} · {s.payment ?? s.orderId}
                </p>
                {file("licence", "Licence")}
                {file("id", "ID")}
                {Object.entries(s.log ?? {}).map(([k, v]) => (
                  <div key={k}>
                    {k.endsWith("Photo")
                      ? file(String(v), k)
                      : k + " " + (k.endsWith("Due") ? rupees(Number(v)) : v)}
                  </div>
                ))}
                {s.status === "confirmed" &&
                  !s.approved &&
                  action("approve", "Verify documents & approve pickup")}
                {(s.status === "out" || (s.status === "confirmed" && s.approved)) &&
                  action(
                    s.status === "out" ? "return" : "pickup",
                    s.status === "out" ? "Mark returned" : "Mark picked up",
                    <>
                      <Field name="km" label="Odometer km" />
                      <Field name="fuel" label="Fuel %" />
                      <Field type="file" name="photo" label="Inspection photo" />
                    </>,
                  )}
                {["out", "confirmed"].includes(s.status) &&
                  action(
                    "extend",
                    "Extend",
                    <>
                      <Field type="datetime-local" name="end" label="New end IST" />
                      <Field name="extensionDue" label="Cumulative extension charge ₹" />
                    </>,
                  )}
                {s.status === "confirmed" && action("cancel", "Cancel booking")}
                {s.status === "cancelled" &&
                  action(
                    "refund",
                    "Request refund",
                    <>
                      <Field
                        name="amount"
                        label="Refund ₹ · tier suggestion if available"
                        value={s.refundAmount === null ? undefined : s.refundAmount / 100}
                      />
                      <label>
                        <input name="confirm" type="checkbox" required /> Confirm amount
                      </label>
                    </>,
                  )}
                {s.refundId && <p>Refund reference {s.refundId}</p>}
              </>
            )}
          </details>
        )
      })}
    </div>
  )
}
