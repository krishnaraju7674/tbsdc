"use server"
import { z } from "zod"
import { eq } from "drizzle-orm"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import sharp from "sharp"
import { randomUUID } from "node:crypto"
import { adminReady, adminIds } from "@/lib/env"
import { authClient, requireAdmin } from "@/lib/admin"
import { site } from "@/config/site"
import { carForm } from "@/lib/fleet"
import { database } from "@/db/connection"
import { cars } from "@/db/schema"

export async function login(form: FormData) {
  const data = z
    .object({ email: z.email().max(254), password: z.string().min(1).max(512) })
    .safeParse(Object.fromEntries(form))
  if (!adminReady || !data.success) redirect("/admin?error=login")
  const supabase = await authClient(true)
  const {
    data: { user },
    error,
  } = await supabase.auth.signInWithPassword(data.data)
  if (error || !user || !adminIds.includes(user.id)) {
    if (user) await supabase.auth.signOut({ scope: "local" })
    redirect("/admin?error=login")
  }
  redirect("/admin")
}
export async function logout() {
  if (adminReady) await (await authClient(true)).auth.signOut({ scope: "local" })
  redirect("/admin")
}

async function upload(photo: File) {
  if (photo.size > 4 * 1024 * 1024) throw new Error("size")
  const image = sharp(Buffer.from(await photo.arrayBuffer()), {
    limitInputPixels: 24000000,
    failOn: "warning",
  })
  const { format, pages } = await image.metadata()
  if (!["jpeg", "png", "webp"].includes(format) || (pages && pages > 1)) throw new Error("type")
  const output = await image
    .rotate()
    .resize({ width: 1600, height: 1200, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 85 })
    .toBuffer()
  const key = randomUUID() + ".webp"
  const { error } = await (
    await authClient(true)
  ).storage
    .from(site.bucket)
    .upload(key, output, { contentType: "image/webp", upsert: false })
  if (error) throw new Error("upload")
  return key
}

export async function saveCar(_old: string, form: FormData) {
  await requireAdmin()
  const input = carForm.safeParse({
    ...Object.fromEntries(form),
    weekendDays: form.getAll("weekendDays"),
    featured: form.get("featured") === "on",
    published: form.get("published") === "on",
  })
  if (!input.success)
    return input.error.issues.map((i) => [i.path.join(" "), i.message].join(" ")).join(". ")
  const id = z.union([z.uuid(), z.literal("new")]).safeParse(form.get("id"))
  if (!id.success) return "Invalid vehicle."
  const db = database()
  const existing =
    id.data === "new" ? null : (await db.select().from(cars).where(eq(cars.id, id.data)))[0]
  if (id.data !== "new" && !existing) return "This vehicle no longer exists."
  if (existing && existing.branch !== input.data.branch)
    return "Pickup branch cannot change on an existing vehicle."
  const remove = z.array(z.string().max(120)).max(10).safeParse(form.getAll("remove"))
  if (!remove.success) return "Check your photo selections."
  const images = (existing?.images ?? []).filter((k) => !remove.data.includes(k))
  const file = form.get("photo")
  if (file instanceof File && file.size) {
    if (images.length >= 10) return "Remove a photo to add another."
    try {
      images.push(await upload(file))
    } catch {
      return "Photo upload failed. Use a single JPEG, PNG or WebP up to 4 MB and 24 megapixels. Check storage access."
    }
  }
  const sample = !!existing?.sample && images.some((k) => k.startsWith("/fleet/"))
  if (input.data.published && (images.length === 0 || sample))
    return "Replace all sample images and include a real car photo before publishing."
  const values = { ...input.data, images, sample }
  try {
    if (existing) await db.update(cars).set(values).where(eq(cars.id, existing.id))
    else await db.insert(cars).values(values)
  } catch {
    return "Could not save the car. Check that the URL slug is unique and retry."
  }
  refresh()
}
export async function removeCar(form: FormData) {
  await requireAdmin()
  const id = z.uuid().parse(form.get("id"))
  if (form.get("confirm") === "on") await database().delete(cars).where(eq(cars.id, id))
  refresh()
}
function refresh(): never {
  revalidatePath("/", "layout")
  redirect("/admin")
}
