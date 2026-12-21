import "server-only"
import { customerReady, adminIds } from "./env"
import { authClient } from "./admin"
export async function customer() {
  if (!customerReady) return null
  const {
    data: { user },
    error,
  } = await (await authClient()).auth.getUser()
  return !error && user?.phone_confirmed_at && user.phone && !adminIds.includes(user.id) ? user.id : null
}
