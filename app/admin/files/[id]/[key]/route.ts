import { isAdmin } from "@/lib/admin"
import { privateFiles } from "@/lib/payments"
import { z } from "zod"
export async function GET(_: Request, { params }: { params: Promise<{ id: string; key: string }> }) {
  const { id, key } = await params
  if (
    !(await isAdmin()) ||
    !z.uuid().safeParse(id).success ||
    !/^(licence|id|(pickup|return)-[a-f0-9-]{36})$/.test(key)
  )
    return new Response(null, { status: 404 })
  const { data } = await privateFiles().download(id + "/" + key)
  if (!data) return new Response(null, { status: 404 })
  return new Response(data, {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "private,no-store",
      "Content-Security-Policy": "default-src 'none'",
    },
  })
}
