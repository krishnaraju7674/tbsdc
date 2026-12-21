import { z } from "zod"
import { branches } from "../config/site"
export const ownerInput = z.object({
  id: z.uuid(),
  branch: z.string().refine((id) => branches.some((b) => b.id === id)),
  name: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[\p{L}\p{M} .’'-]+$/u),
  model: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[\p{L}\p{M}\d .()+&'-]+$/u),
  year: z
    .string()
    .regex(/^\d{4}$/)
    .transform(Number)
    .refine((y) => y >= 1886 && y <= new Date().getFullYear() + 1),
  consent: z.literal("on"),
})
export const leadStatus = z.enum(["new", "contacted", "closed"])
