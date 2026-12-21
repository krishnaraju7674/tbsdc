import "server-only"
import { customerReady, adminIds } from "./env"
import { authClient } from "./admin"
export async function verifiedPhone() {
  if (!customerReady) return null
  const {
    data: { user },
    error,
  } = await (await authClient()).auth.getUser()
  const phone = user?.phone?.replace(/^\+/, "")
  return !error &&
    user?.phone_confirmed_at &&
    !adminIds.includes(user.id) &&
    phone &&
    /^91\d{10}$/.test(phone)
    ? phone
    : null
}
export async function customer() {
  if (!customerReady) return null
  const {
    data: { user },
    error,
  } = await (await authClient()).auth.getUser()
  return !error && user?.phone_confirmed_at && user.phone && !adminIds.includes(user.id) ? user.id : null
}
