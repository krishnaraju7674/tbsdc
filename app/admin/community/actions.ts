"use server"
import { and, eq } from "drizzle-orm"
import { z } from "zod"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { database } from "@/db/connection"
import { pages, reviews, extensions } from "@/db/community"
import { requireAdmin } from "@/lib/admin"
import { slug } from "@/lib/fleet"
import { sendConfirmation } from "@/lib/sms"
export async function manageCommunity(f: FormData) {
  await requireAdmin()
  const db = database()
  try {
    const op = z.enum(["content", "moderate", "quote", "reject", "send"]).parse(f.get("op"))
    const published = f.get("published") === "on"
    if (op === "content") {
      const p = z
        .object({
          kind: z.enum(["area", "post"]),
          slug,
          title: z.string().trim().min(1).max(120),
          summary: z.string().trim().min(1).max(250),
          body: z.string().trim().min(1).max(20000),
          question: z.string().trim().max(250),
          answer: z.string().trim().max(1500),
          distance: z.union([
            z.literal("").transform(() => null),
            z.coerce.number().int().positive().max(1000),
          ]),
        })
        .parse(Object.fromEntries(f))
      if (p.kind === "area" && (!p.question || !p.answer)) throw Error()
      const values = { ...p, published, updated: new Date() }
      await db
        .insert(pages)
        .values(values)
        .onConflictDoUpdate({ target: [pages.kind, pages.slug], set: values })
    } else {
      const booking = z.uuid().parse(f.get("booking"))
      if (op === "send") await sendConfirmation(booking, true)
      else if (op === "moderate")
        await db.update(reviews).set({ published }).where(eq(reviews.booking, booking))
      else {
        const amount =
          op === "quote"
            ? Math.round(
                Number(
                  z
                    .string()
                    .regex(/^\d{1,7}(\.\d{1,2})?$/)
                    .parse(f.get("amount")),
                ) * 100,
              )
            : null
        const requested = new Date(z.iso.datetime().parse(f.get("requested")))
        const [changed] = await db
          .update(extensions)
          .set({ amount, status: op === "quote" ? "quoted" : "rejected" })
          .where(
            and(
              eq(extensions.booking, booking),
              eq(extensions.status, "pending"),
              eq(extensions.requested, requested),
            ),
          )
          .returning()
        if (!changed) throw Error()
      }
    }
  } catch {
    redirect("/admin/community?error=1")
  }
  revalidatePath("/", "layout")
  redirect("/admin/community")
}
