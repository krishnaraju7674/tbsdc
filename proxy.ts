import { site } from "./config/site"
import { type NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@supabase/ssr"

export async function proxy(req: NextRequest) {
  if (!site.onlineBooking && /^\/(book|account)(\/|$)/.test(req.nextUrl.pathname)) {
    if (req.method !== "GET" && req.method !== "HEAD") return new NextResponse(null, { status: 404 })
    return NextResponse.redirect(
      new URL(req.nextUrl.pathname.startsWith("/book") ? "/cars" : "/contact", req.url),
    )
  }
  const url = process.env.SUPABASE_URL,
    key = process.env.SUPABASE_PUBLISHABLE_KEY
  if (!url || !key || process.env.DEMO_MODE === "true") return NextResponse.next()
  let response = NextResponse.next({ request: req })
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll(values) {
        for (const { name, value } of values) req.cookies.set(name, value)
        response = NextResponse.next({ request: req })
        for (const { name, value, options } of values)
          response.cookies.set(name, value, { ...options, httpOnly: true, sameSite: "lax" })
      },
    },
  })
  // Persist refreshed tokens. Each page and action still verifies the user independently.
  await supabase.auth.getUser()
  response.headers.set("Cache-Control", "private, no-store")
  return response
}
export const config = { matcher: ["/admin/:path*", "/book/:path*", "/account/:path*"] }
