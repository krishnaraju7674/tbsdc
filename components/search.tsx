"use client"
import dynamic from "next/dynamic"
import { useState } from "react"
import { CalendarDays, Search, MapPin, ChevronDown, Check } from "lucide-react"
import { pickup, branches } from "@/config/site"
import { dateLabel, validTrip } from "@/lib/trip"
import type { Filters } from "@/lib/fleet"
import { Popover, PopoverTrigger, PopoverContent } from "./ui/popover"
import { Button } from "./ui/button"
import { cn } from "@/lib/utils"
const Calendar = dynamic(() => import("./calendar"), {
  ssr: false,
  loading: () => <div className="p-5">Loading calendar…</div>,
})
const trigger =
  "text-left min-h-14 px-1.5 lg:px-5 flex items-center gap-2.5 lg:gap-3 hover:bg-muted rounded-xl w-full"
const icon = "text-primary shrink-0 size-[21px] lg:size-[24px]"
const title = "block text-[12px] lg:text-[13px] text-secondary font-medium mb-1"
const valueClass = "block text-[13px] lg:text-[15px] font-semibold"
export function SearchBar({
  initial = {},
  path = "/cars",
  compact = false,
}: {
  initial?: Filters
  path?: string
  compact?: boolean
}) {
  const [area, setArea] = useState(initial.area ?? pickup)
  const [open, setOpen] = useState("")
  const [start, setStart] = useState(initial.start)
  const [end, setEnd] = useState(initial.end)
  const [error, setError] = useState(false)
  return (
    <form
      method="get"
      action={path}
      className={cn("bg-white rounded-[18px] p-4 lg:p-5 relative", compact ? "border" : "search-panel")}
      onSubmit={(e) => {
        if (!validTrip({ start, end }) || (path !== "/cars" && !start)) {
          e.preventDefault()
          setError(true)
          setOpen(start ? "end" : "start")
        }
      }}
    >
      <input type="hidden" name="area" value={area} />
      {Object.entries(initial).map(
        ([k, v]) =>
          !["area", "start", "end"].includes(k) && <input type="hidden" key={k} name={k} value={v} />,
      )}
      {start && <input type="hidden" name="start" value={start} />}
      {end && <input type="hidden" name="end" value={end} />}
      <div className="grid grid-cols-2 md:grid-cols-[1.08fr_1fr_1fr_.75fr] items-center gap-y-2 md:gap-1">
        <Popover
          open={open === "area"}
          onOpenChange={(v) => setOpen((previous) => (v ? "area" : previous === "area" ? "" : previous))}
        >
          <PopoverTrigger
            className={cn(
              trigger,
              "col-span-2 md:col-span-1 max-md:border-b max-md:rounded-none max-md:pb-2",
            )}
          >
            <MapPin className={icon} />
            <span>
              <span className={title}>Pickup location</span>
              <span className={valueClass}>{area}</span>
            </span>
            <ChevronDown size={16} className="text-secondary ml-auto" />
          </PopoverTrigger>
          <PopoverContent>
            {branches
              .filter((b) => path === "/cars" || b.area === area)
              .map((b) => (
                <button
                  key={b.id}
                  type="button"
                  className="flex items-center gap-2 text-sm font-semibold min-h-11"
                  onClick={() => {
                    setArea(b.area)
                    setOpen("")
                  }}
                >
                  {area === b.area && <Check className="text-primary" size={18} />}
                  {b.city} · {b.area}
                </button>
              ))}
          </PopoverContent>
        </Popover>
        {(["start", "end"] as const).map((k) => {
          const first = k === "start",
            v = first ? start : end
          return (
            <div className={cn("md:border-l md:pl-1", !first && "border-l pl-1")} key={k}>
              <Popover
                open={open === k}
                onOpenChange={(b) => setOpen((previous) => (b ? k : previous === k ? "" : previous))}
              >
                <PopoverTrigger className={cn(trigger, "max-md:items-start max-md:gap-1.5")}>
                  <CalendarDays className={cn(icon, "max-md:size-[17px] max-md:mt-0.5")} />
                  <span>
                    <span className={title}>{first ? "Pickup" : "Return"} date &amp; time</span>
                    <span className={cn(valueClass, "max-md:text-xs")}>
                      {v ? dateLabel(v) : "Select date & time"}
                    </span>
                  </span>
                  <ChevronDown size={16} className="text-secondary ml-auto hidden md:block shrink-0" />
                </PopoverTrigger>
                <PopoverContent
                  onCloseAutoFocus={(event) => {
                    if (open && open !== k) event.preventDefault()
                  }}
                >
                  <Calendar
                    value={v}
                    after={first ? undefined : start}
                    onSelect={(chosen) => {
                      setError(false)
                      if (first) {
                        setStart(chosen)
                        if (end && end <= chosen) setEnd(undefined)
                        setOpen("end")
                      } else {
                        setEnd(chosen)
                        setOpen(start ? "" : "start")
                      }
                    }}
                  />
                </PopoverContent>
              </Popover>
            </div>
          )
        })}
        <Button
          size="lg"
          className="col-span-2 md:col-span-1 md:ml-2 h-[52px] lg:h-[60px] px-2 md:text-[13px] lg:text-base whitespace-nowrap"
        >
          <Search size={20} />
          {path === "/cars" ? "Search cars" : "Apply dates"}
        </Button>
      </div>
      {error && (
        <p className="text-sm text-red-700 pt-2" role="alert">
          Choose both dates with a return after pickup.
        </p>
      )}
    </form>
  )
}
