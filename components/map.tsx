"use client"
import { useEffect, useRef, useState } from "react"
import { site, mapSrc } from "@/config/site"
export function AreaMap() {
  const container = useRef<HTMLDivElement>(null)
  const [visible, show] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          show(true)
          observer.disconnect()
        }
      },
      { rootMargin: "250px" },
    )
    if (container.current) observer.observe(container.current)
    return () => observer.disconnect()
  }, [])
  return (
    <div ref={container} className="rounded-2xl overflow-hidden h-64 bg-muted border">
      {visible && (
        <iframe
          title={site.name + " pickup location"}
          className="w-full h-full"
          src={mapSrc}
          referrerPolicy="no-referrer-when-downgrade"
        />
      )}
    </div>
  )
}
