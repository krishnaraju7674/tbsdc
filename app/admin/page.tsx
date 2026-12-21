import Link from "next/link"
import { z } from "zod"
import { asc } from "drizzle-orm"
import { notFound } from "next/navigation"
import { Button } from "@/components/ui/button"
import { isAdmin } from "@/lib/admin"
import { adminReady } from "@/lib/env"
import { resolvePhotos } from "@/lib/inventory"
import { database } from "@/db/connection"
import { cars } from "@/db/schema"
import { type Params, rupees } from "@/lib/fleet"
import { login, logout } from "./actions"
import { Editor } from "./editor"
export const metadata = {
  title: "Fleet administration",
  description: "Manage vehicles and rental rates.",
  robots: { index: false, follow: false },
}
export const dynamic = "force-dynamic"

export default async function Admin({ searchParams }: { searchParams: Promise<Params> }) {
  const { edit, error } = await searchParams
  if (!(await isAdmin()))
    return (
      <div className="wrap page">
        <form action={login} className="panel mx-auto max-w-md space-y-5">
          <h1 className="text-3xl">Admin sign in</h1>
          {!adminReady && (
            <p>
              Administration is unavailable in this preview. Connect Supabase and configure an
              administrator to enable sign-in.
            </p>
          )}
          {error === "login" && (
            <p role="alert" className="text-red-700">
              Unable to sign in with these credentials.
            </p>
          )}
          <label className="label">
            Email
            <input
              className="field"
              type="email"
              name="email"
              autoComplete="username"
              required
              disabled={!adminReady}
            />
          </label>
          <label className="label">
            Password
            <input
              className="field"
              type="password"
              name="password"
              autoComplete="current-password"
              required
              disabled={!adminReady}
            />
          </label>
          <Button disabled={!adminReady}>Sign in</Button>
        </form>
      </div>
    )
  const list = await database().select().from(cars).orderBy(asc(cars.name))
  const current = list.find((c) => c.id === edit)
  if (edit !== undefined && edit !== "new" && (!z.uuid().safeParse(edit).success || !current)) notFound()
  return (
    <div className="wrap page">
      <div className="flex gap-4 justify-between flex-wrap items-center">
        <h1 className="text-3xl">Fleet & rates</h1>
        <Link className="link" href="/admin/owners">
          Owner enquiries
        </Link>
        <Link className="link" href="/admin/community">
          Content, requests and SMS
        </Link>
        <Link className="link" href="/admin/rentals">
          Bookings & calendar →
        </Link>
        <form action={logout}>
          <Button variant="outline">Sign out</Button>
        </form>
      </div>
      {edit ? (
        <Editor
          key={current?.id ?? "new"}
          car={current}
          photos={current ? resolvePhotos(current).images : []}
        />
      ) : (
        <>
          <Button asChild className="my-7">
            <Link href="/admin?edit=new">Add car</Link>
          </Button>
          {list.map((c) => (
            <div className="flex items-center justify-between gap-4 py-4 border-t" key={c.id}>
              <div>
                <h2 className="text-lg">
                  {c.name} · {c.branch}
                </h2>
                <p className="text-sm">
                  {c.sample ? "Sample draft" : c.published ? "Published" : "Draft"} ·{" "}
                  {c.weekday ? rupees(c.weekday) + " / 24 h" : "No rate"}{" "}
                  {c.weekend ? " · " + rupees(c.weekend) + " weekend" : ""}
                </p>
              </div>
              <Link href={"/admin?edit=" + c.id} className="link">
                Edit
              </Link>
            </div>
          ))}
        </>
      )}
    </div>
  )
}
