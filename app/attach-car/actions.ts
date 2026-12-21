"use server"
import { redirect } from "next/navigation"
import { eq } from "drizzle-orm"
import { z } from "zod"
import { database } from "@/db/connection"
import { leads } from "@/db/schema"
import { requireAdmin } from "@/lib/admin"
import { ownerInput, leadStatus } from "@/lib/owners"
import { verifiedPhone } from "@/lib/customer"

export async function submitLead(_: string, f: FormData) {
  const phone = await verifiedPhone()
  if (!phone) return "Verify your mobile number first."
  const input = ownerInput.safeParse(Object.fromEntries(f))
  if (!input.success) return "Check your name, car model, year, pickup city and consent."
  const { id, name, branch, model, year } = input.data
  try {
    await database().insert(leads).values({ id, name, branch, model, year, phone }).onConflictDoNothing()
  } catch {
    return "Could not save your enquiry. Please try again."
  }
  return "saved"
}
export async function updateLead(f: FormData) {
  await requireAdmin()
  const id = z.uuid().parse(f.get("id"))
  const status = leadStatus.parse(f.get("status"))
  await database().update(leads).set({ status }).where(eq(leads.id, id))
  redirect("/admin/owners")
}
