import "server-only"
import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { adminReady, adminIds } from "./env"

export async function authClient(writable = false) {
  const jar = await cookies()
  return createServerClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll(values) {
        if (writable)
          for (const { name, value, options } of values)
            jar.set(name, value, { ...options, httpOnly: true, sameSite: "lax" })
      },
    },
  })
}
export async function isAdmin() {
  if (!adminReady) return false
  const supabase = await authClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()
  return !error && !!user && adminIds.includes(user.id)
}
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin")
}
