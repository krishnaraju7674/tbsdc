"use client"
import { useState } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight, Camera } from "lucide-react"
import { cn } from "@/lib/utils"
export function Gallery({
  name,
  images,
  category,
  card,
  sample,
}: {
  name: string
  images: string[]
  category: string
  card?: boolean
  sample: boolean
}) {
  const [index, change] = useState(0)
  const total = images.length
  if (!total)
    return (
      <div
        className={cn(
          "photo relative flex flex-col items-center justify-center gap-2 text-secondary",
          card ? "aspect-[1.78]" : "aspect-[1.42] rounded-2xl",
        )}
      >
        <span className="absolute top-4 left-4 text-xs font-semibold">{category}</span>
        <Camera size={32} />
        <span>Photo coming soon</span>
      </div>
    )
  const image = (
    <Image
      src={images[index]}
      alt={name + " – " + (sample ? "illustration " : "photo ") + (index + 1)}
      fill
      sizes={
        card
          ? "(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 400px"
          : "(max-width: 900px) 90vw, 650px"
      }
      loading={card ? "lazy" : "eager"}
      className={cn(
        "transition-transform duration-300 group-hover/photo:scale-[1.035]",
        sample ? "mix-blend-multiply object-contain" : card ? "object-cover" : "object-contain",
      )}
    />
  )
  return (
    <div
      className={cn(
        "relative group/photo photo",
        card ? "aspect-[1.78]" : "aspect-[1.42] rounded-2xl overflow-hidden",
      )}
    >
      <div className={cn("absolute", sample ? "inset-x-[6%] top-[13%] bottom-[4%]" : "inset-0")}>
        {image}
      </div>
      <span className="absolute top-3.5 left-4 rounded-md border border-black/5 bg-white/95 py-1 px-2.5 text-[12px] text-secondary font-semibold pointer-events-none">
        {category}
      </span>
      {total > 1 && (
        <>
          <button
            type="button"
            className="absolute z-10 right-1.5 top-1.5 min-h-11 px-2 text-secondary flex gap-1.5 items-center text-xs font-medium"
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
                "absolute z-10 top-1/2 -translate-y-1/2 size-11 grid place-items-center focus:opacity-100 transition-opacity",
                card && "md:opacity-0 md:group-hover:opacity-100",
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
