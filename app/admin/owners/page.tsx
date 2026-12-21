import Link from "next/link"
import { desc } from "drizzle-orm"
import { requireAdmin } from "@/lib/admin"
import { database } from "@/db/connection"
import { leads } from "@/db/schema"
import { Button } from "@/components/ui/button"
import { dateLabel } from "@/lib/trip"
import { local } from "@/lib/rental"
import { leadStatus } from "@/lib/owners"
import { updateLead } from "@/app/attach-car/actions"
export const dynamic = "force-dynamic"
export const metadata = { title: "Owner enquiries", robots: { index: false } }
export default async function Owners() {
  await requireAdmin()
  const rows = await database().select().from(leads).orderBy(desc(leads.created))
  return (
    <section className="wrap page space-y-5">
      <Link className="link" href="/admin">
        ← Admin
      </Link>
      <h1>Owner enquiries</h1>
      {!rows.length && <p>No enquiries yet.</p>}
      {rows.map((r) => (
        <article key={r.id} className="panel space-y-3 break-words">
          <p className="kicker">
            {r.branch} · {dateLabel(local(r.created))} IST
          </p>
          <h2>
            {r.model} · {r.year}
          </h2>
          <p>
            {r.name} ·{" "}
            <a className="link" href={"tel:+" + r.phone}>
              +{r.phone}
            </a>
          </p>
          <form action={updateLead} className="flex flex-wrap items-end gap-3">
            <input type="hidden" name="id" value={r.id} />
            <label className="label">
              Status
              <select className="field" name="status" defaultValue={r.status}>
                {leadStatus.options.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <Button>Update status</Button>
          </form>
        </article>
      ))}
    </section>
  )
}
