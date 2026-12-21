import Link from "next/link"
import { desc, eq } from "drizzle-orm"
import { database } from "@/db/connection"
import { pages, reviews, extensions, messages } from "@/db/community"
import { slots } from "@/db/rental"
import { requireAdmin } from "@/lib/admin"
import { smsReady } from "@/lib/sms"
import { local } from "@/lib/rental"
import { Button } from "@/components/ui/button"
import { manageCommunity } from "./actions"
export const dynamic = "force-dynamic"
export const metadata = { title: "Content and trip requests", robots: { index: false } }
function Editor({ p }: { p?: typeof pages.$inferSelect }) {
  return (
    <details className="panel">
      <summary className="cursor-pointer">
        {p ? p.title + (p.published ? " · Live" : " · Draft") : "Create an area or post"}
      </summary>
      <form action={manageCommunity} className="space-y-3 py-4">
        <label className="label">
          Type
          <select className="field" name="kind" defaultValue={p?.kind}>
            <option value="area">Area</option>
            <option value="post">Blog post</option>
          </select>
        </label>
        <p>Saving replaces the page with the same type and slug. Areas need a question and answer.</p>
        {(["slug", "title", "summary", "body", "question", "answer", "distance"] as const).map((k) => (
          <label key={k} className="label">
            {k === "distance" ? "Verified delivery distance in km (optional)" : k}
            {k === "body" || k === "answer" ? (
              <textarea
                rows={k === "body" ? 8 : 3}
                className="field"
                name={k}
                defaultValue={p?.[k] || ""}
                required={k === "body"}
              />
            ) : (
              <input
                className="field"
                name={k}
                defaultValue={p?.[k] ?? ""}
                required={["slug", "title", "summary"].includes(k)}
              />
            )}
          </label>
        ))}
        <label className="block">
          <input type="checkbox" name="published" defaultChecked={p?.published} /> Publish
        </label>
        <Button name="op" value="content">
          Save page
        </Button>
      </form>
    </details>
  )
}
export default async function Community({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  await requireAdmin()
  const db = database()
  const content = await db.select().from(pages).orderBy(desc(pages.updated))
  const requests = await db
    .select({ x: extensions, end: slots.end, status: slots.status })
    .from(extensions)
    .innerJoin(slots, eq(slots.id, extensions.booking))
  const feedback = await db.select().from(reviews).orderBy(desc(reviews.created))
  const sms = await db.select().from(messages).orderBy(desc(messages.updated))
  return (
    <section className="wrap page space-y-4 break-words">
      <Link className="link" href="/admin">
        ← Admin
      </Link>
      <h1>Content and trip requests</h1>
      {(await searchParams).error && (
        <p role="alert">Unable to save. Check the fields and current status.</p>
      )}
      <h2>Extension requests · IST</h2>
      {requests
        .filter(
          ({ x, end, status }) =>
            x.status === "pending" && +end === +x.original && ["confirmed", "out"].includes(status),
        )
        .map(({ x }) => (
          <form action={manageCommunity} className="panel space-y-3" key={x.booking}>
            {x.booking}
            <p>
              {local(x.original)} → {local(x.requested)}
            </p>
            <input type="hidden" name="booking" value={x.booking} />
            <input type="hidden" name="requested" value={x.requested.toISOString()} />
            <label>
              Extra charge (₹)
              <input className="field" name="amount" required inputMode="decimal" />
            </label>
            <Button name="op" value="quote">
              Quote
            </Button>{" "}
            <button formNoValidate className="link" name="op" value="reject">
              Decline
            </button>
          </form>
        ))}
      <h2>Review moderation</h2>
      {feedback.map((r) => (
        <form action={manageCommunity} className="panel space-y-3" key={r.booking}>
          <input type="hidden" name="booking" value={r.booking} />
          <p>
            {r.stars}/5 · {r.body}
          </p>
          <label className="block">
            <input type="checkbox" name="published" defaultChecked={r.published} /> Publish anonymously
          </label>
          <Button name="op" value="moderate">
            Save review status
          </Button>
        </form>
      ))}
      <h2>Confirmation SMS</h2>
      <p>
        {smsReady()
          ? "Accepted means submitted to Twilio. Check uncertain sends with the provider."
          : "SMS disabled"}
      </p>
      {sms.map((m) => (
        <form action={manageCommunity} className="panel" key={m.booking}>
          {m.booking} · {m.status} {m.reference}
          <input type="hidden" name="booking" value={m.booking} />
          {smsReady() && ["queued", "disabled", "failed"].includes(m.status) && (
            <Button name="op" value="send">
              Send confirmation
            </Button>
          )}
        </form>
      ))}
      <h2>Areas and blog</h2>
      <Editor />
      {content.map((p) => (
        <Editor key={p.kind + p.slug} p={p} />
      ))}
    </section>
  )
}
