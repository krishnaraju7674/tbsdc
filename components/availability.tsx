"use client"
import { useState } from "react"
import { DayPicker } from "react-day-picker"
import "react-day-picker/style.css"
import { format } from "date-fns"
import { dateLabel } from "@/lib/trip"
export function Availability({
  today,
  blocks,
  preview,
}: {
  today: string
  blocks: string[][]
  preview: boolean
}) {
  const first = new Date(today + "T12:00")
  const [day, set] = useState(first)
  const matches = (date: Date) =>
    blocks.filter(
      ([a, b]) => a < format(date, "yyyy-MM-dd") + "T24:00" && b > format(date, "yyyy-MM-dd") + "T00:00",
    )
  return (
    <div className="mt-6">
      <h2 className="text-2xl">Availability calendar</h2>
      <p className="text-sm my-2">
        {preview
          ? "Preview only · confirm availability with us"
          : "Highlighted days have blocked hours. Choose a day to see details."}
      </p>
      <div className="flex gap-5 flex-wrap items-center">
        <DayPicker
          mode="single"
          required
          selected={day}
          onSelect={set}
          startMonth={first}
          disabled={{ before: first }}
          modifiers={{ busy: (d) => matches(d).length > 0 }}
          modifiersClassNames={{ busy: "bg-amber-100" }}
          style={
            {
              "--rdp-accent-color": "var(--brand)",
              "--rdp-day-width": "min(11vw,42px)",
              "--rdp-day_button-width": "min(11vw,40px)",
            } as React.CSSProperties
          }
        />
        {!preview && (
          <div>
            <h3>{format(day, "d MMM yyyy")}</h3>
            {matches(day).length ? (
              matches(day).map(([a, b]) => (
                <p key={a}>
                  Blocked {dateLabel(a)} – {dateLabel(b)} IST
                </p>
              ))
            ) : (
              <p>No blocked hours</p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
