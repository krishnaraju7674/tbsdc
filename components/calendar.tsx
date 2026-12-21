"use client"
import { useState } from "react"
import { DayPicker } from "react-day-picker"
import "react-day-picker/style.css"
import { format } from "date-fns"
import { Button } from "./ui/button"
import { localNow } from "@/lib/trip"

export default function Calendar({
  value,
  after,
  onSelect,
}: {
  value?: string
  after?: string
  onSelect: (v: string) => void
}) {
  const [now] = useState(() => localNow())
  const minimum = after && after > now ? after : now
  const first = new Date(minimum.slice(0, 10) + "T12:00")
  const [selected, setSelected] = useState(value ? new Date(value.slice(0, 10) + "T12:00") : first)
  const [time, setTime] = useState(value?.slice(11) || after?.slice(11) || "10:00")
  const choice = format(selected, "yyyy-MM-dd") + "T" + time
  const valid = Boolean(time) && choice >= now && (!after || choice > after)
  return (
    <div className="text-sm">
      <DayPicker
        mode="single"
        required
        defaultMonth={selected}
        selected={selected}
        onSelect={setSelected}
        disabled={{ before: first }}
        startMonth={first}
        style={
          {
            "--rdp-accent-color": "var(--brand)",
            "--rdp-day-width": "min(11.5vw,42px)",
            "--rdp-day_button-width": "min(11vw,40px)",
          } as React.CSSProperties
        }
      />
      <label className="flex justify-between items-center gap-3 mt-3 font-semibold">
        Time (IST)
        <input
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          className="border min-h-11 rounded-lg px-2"
        />
      </label>
      {!valid && <p className="mt-2 text-red-700">Select a later date or time.</p>}
      <Button type="button" disabled={!valid} className="mt-3 w-full" onClick={() => onSelect(choice)}>
        Set {after ? "return" : "pickup"}
      </Button>
    </div>
  )
}
