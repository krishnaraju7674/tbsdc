"use client"
import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ChevronLeft, ChevronRight, Camera } from "lucide-react"
import { cn } from "@/lib/utils"
export function Gallery({
  name,
  images,
  category,
  href,
  sample,
}: {
  name: string
  images: string[]
  category: string
  href?: string
  sample: boolean
}) {
  const [index, change] = useState(0)
  const total = images.length
  const image = (
    <Image
      src={images[index]}
      alt={name + " – " + (sample ? "illustration " : "photo ") + (index + 1)}
      fill
      sizes={
        href
          ? "(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 400px"
          : "(max-width: 900px) 90vw, 650px"
      }
      loading={href ? "lazy" : "eager"}
      className={cn(
        "object-contain transition-transform duration-300 group-hover/photo:scale-[1.035]",
        sample && "mix-blend-multiply",
      )}
    />
  )
  return (
    <div
      className={cn(
        "relative group/photo photo",
        href ? "aspect-[1.78]" : "aspect-[1.42] rounded-2xl overflow-hidden",
      )}
    >
      <div className={cn("absolute", sample ? "inset-x-[6%] top-[13%] bottom-[4%]" : "inset-0")}>
        {href ? (
          <Link
            href={href}
            prefetch={false}
            className="relative block h-full w-full"
            aria-label={"View " + name}
          >
            {image}
          </Link>
        ) : (
          image
        )}
      </div>
      <span className="absolute top-3.5 left-4 rounded-md border border-black/5 bg-white/95 py-1 px-2.5 text-[12px] text-secondary font-semibold pointer-events-none">
        {category}
      </span>
      {total > 1 && (
        <>
          <button
            type="button"
            className="absolute right-1.5 top-1.5 min-h-11 px-2 text-secondary flex gap-1.5 items-center text-xs font-medium"
            aria-label={"Next photo of " + name}
            onClick={() => change((index + 1) % total)}
          >
            <span className="flex items-center gap-1.5 rounded bg-white/90 px-2 py-1">
              <Camera size={15} />
              {index + 1}/{total}
            </span>
          </button>
          {[false, true].map((next) => (
            <button
              type="button"
              aria-label={(next ? "Next" : "Previous") + " image"}
              key={String(next)}
              className={cn(
                "absolute top-1/2 -translate-y-1/2 size-11 grid place-items-center focus:opacity-100 transition-opacity",
                href && "md:opacity-0 md:group-hover/photo:opacity-100",
                next ? "right-0" : "left-0",
              )}
              onClick={() => change((index + total + (next ? 1 : -1)) % total)}
            >
              <span className="bg-white/95 rounded-full p-1 shadow-sm">
                {next ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
              </span>
            </button>
          ))}
        </>
      )}
    </div>
  )
}
