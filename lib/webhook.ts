import { createHmac, timingSafeEqual } from "node:crypto"
import { z } from "zod"
export function paymentEvent(body: Buffer, signature: string, secret: string) {
  if (
    !secret ||
    !/^\w{64}$/.test(signature) ||
    !/^[\da-f]{64}$/i.test(signature) ||
    !timingSafeEqual(createHmac("sha256", secret).update(body).digest(), Buffer.from(signature, "hex"))
  )
    throw Error("Invalid signature")
  const payload = JSON.parse(body.toString())
  if (payload.event !== "payment.captured" && payload.event !== "order.paid") return null
  return z
    .object({
      id: z.string().regex(/^pay_\w+$/),
      order_id: z.string().regex(/^order_\w+$/),
      amount: z.number().int().positive(),
      currency: z.literal("INR"),
      status: z.literal("captured"),
    })
    .parse(payload.payload.payment.entity)
}
