import "server-only"
import sharp from "sharp"
import { privateFiles } from "./payments"
export async function saveImage(file: FormDataEntryValue | null, key: string) {
  if (!(file instanceof File) || !file.size || file.size > 2000000) throw Error("Image required")
  const photo = sharp(Buffer.from(await file.arrayBuffer()), {
    limitInputPixels: 24000000,
    failOn: "warning",
  })
  const meta = await photo.metadata()
  if (!["jpeg", "png", "webp"].includes(meta.format) || (meta.pages ?? 1) > 1) throw Error("Image type")
  const bytes = await photo
    .rotate()
    .resize({ width: 2000, height: 2000, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 90 })
    .toBuffer()
  const { error } = await privateFiles().upload(key, bytes, { contentType: "image/webp" })
  if (error) throw Error("Upload failed")
}
