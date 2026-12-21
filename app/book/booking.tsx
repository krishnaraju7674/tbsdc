"use client"
import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { specifications } from "@/lib/fleet"
import Image from "next/image"
import Link from "next/link"
import { ShieldCheck, MapPin, LockKeyhole } from "lucide-react"
import { type Trip, type Car, rupees } from "@/lib/fleet"
import { site, pickup } from "@/config/site"
import { Button } from "@/components/ui/button"
import { checkout, otp } from "./actions"
import type { quote } from "@/lib/rental"
export function Booking({
  car,
  trip,
  enabled,
  pass,
  delivery,
}: {
  car: Car
  trip: Trip
  enabled: boolean
  pass: boolean
  delivery: boolean
}) {
  const router = useRouter()
  const [plan, choose] = useState("120"),
    [damage, cover] = useState(false),
    [deliver, ship] = useState(false)
  const [address, location] = useState(""),
    [coupon, code] = useState(""),
    [start, from] = useState(trip.start || ""),
    [end, to] = useState(trip.end || "")
  const [price, set] = useState<ReturnType<typeof quote>>(),
    [distance, km] = useState(0),
    [notice, say] = useState("")
  const [phone, number] = useState(""),
    [token, pin] = useState(""),
    [stage, next] = useState(0)
  const [pending, run] = useTransition()
  const input = {
    car: car.slug,
    trip: { start, end, area: trip.area },
    options: { plan, damage, delivery: deliver, address, coupon },
  }
  function action(work: () => Promise<void>) {
    say("")
    run(async () => {
      try {
        await work()
      } catch {
        say("Something went wrong. Please check your connection and try again.")
      }
    })
  }
  function submit(data?: FormData) {
    action(async () => {
      const result = await checkout(input, data)
      if (result.error) say(result.error)
      else if (result.price) {
        set(result.price)
        km(result.distance)
      } else if (result.id) router.push("/book/" + result.id)
    })
  }
  return (
    <div className="grid lg:grid-cols-[1.5fr_1fr] gap-6 items-start">
      <div className="space-y-5">
        <form
          className="panel"
          onChange={() => {
            set(undefined)
            say("")
          }}
          onSubmit={(e) => {
            e.preventDefault()
            submit()
          }}
        >
          <fieldset disabled={pending} className="space-y-5">
            <h2 className="text-2xl">1. Dates & plan</h2>
            <p className="flex items-center gap-2 text-sm">
              <MapPin size={17} />
              {trip.area ?? pickup} · IST
            </p>
            <div className="grid sm:grid-cols-2 gap-3">
              {(["Pickup", "Return"] as const).map((label, i) => (
                <label className="label min-w-0" key={label}>
                  {label}
                  <input
                    className="field min-w-0"
                    type="datetime-local"
                    required
                    value={i ? end : start}
                    onChange={(e) => (i ? to : from)(e.target.value)}
                  />
                </label>
              ))}
            </div>
            <div>
              <h3 className="text-base mb-2">Kilometres per 24 hours</h3>
              <div className="grid grid-cols-3 gap-2">
                {["120", "300", "unlimited"].map((k, i) => (
                  <button
                    type="button"
                    key={k}
                    aria-pressed={plan === k}
                    className="rounded-xl border py-4 text-xs sm:text-base font-bold aria-pressed:bg-tint aria-pressed:border-primary aria-pressed:text-primary"
                    onClick={() => {
                      choose(k)
                      set(undefined)
                      say("")
                    }}
                  >
                    {site.plans[i]}
                  </button>
                ))}
              </div>
            </div>
            {pass && (
              <label className="flex gap-3 items-center">
                <input type="checkbox" checked={damage} onChange={(e) => cover(e.target.checked)} />
                Add damage pass
              </label>
            )}
            {delivery && (
              <label className="flex gap-3 items-center">
                <input type="checkbox" checked={deliver} onChange={(e) => ship(e.target.checked)} />
                Deliver to my address
              </label>
            )}
            {deliver && (
              <label className="label">
                Delivery address
                <input
                  className="field"
                  maxLength={300}
                  required
                  disabled={!enabled}
                  value={address}
                  onChange={(e) => location(e.target.value)}
                />
              </label>
            )}
            <label className="label">
              Coupon (optional)
              <input
                className="field"
                maxLength={30}
                value={coupon}
                onChange={(e) => code(e.target.value)}
              />
            </label>
            {enabled ? (
              <Button className="w-full">Check availability & price</Button>
            ) : (
              <p className="rounded-xl bg-tint p-4 text-sm">
                {car.sample ? "Sample car · Preview only. " : ""}Online payment is unavailable until
                rates and booking services are configured. No documents or money are collected.
              </p>
            )}
          </fieldset>
        </form>
        {price && (
          <section className="panel space-y-4">
            <h2 className="text-2xl">2. Driver verification</h2>
            {stage < 2 ? (
              <>
                <label className="label">
                  Mobile number (+91)
                  <input
                    className="field"
                    type="tel"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => {
                      number(e.target.value)
                      next(0)
                    }}
                  />
                </label>
                {stage === 1 && (
                  <label className="label">
                    SMS code
                    <input
                      className="field"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      value={token}
                      onChange={(e) => pin(e.target.value)}
                    />
                  </label>
                )}
                <Button
                  disabled={pending}
                  onClick={() =>
                    action(async () => {
                      if (await otp(phone, stage === 0 ? undefined : token)) next(stage + 1)
                      else say("Check the phone number or code and try again.")
                    })
                  }
                >
                  {stage ? "Verify code" : "Send OTP"}
                </Button>
                {stage === 1 && (
                  <button className="link ml-3" onClick={() => next(0)}>
                    Resend
                  </button>
                )}
              </>
            ) : (
              <form
                className="space-y-4"
                onSubmit={(e) => {
                  e.preventDefault()
                  submit(new FormData(e.currentTarget))
                }}
              >
                <input type="hidden" name="total" value={price.total} />
                <input type="hidden" name="phone" value={phone} />
                <label className="label">
                  Driver’s full name
                  <input required name="driver" className="field" maxLength={100} />
                </label>
                <p className="text-sm">
                  Private uploads for staff verification. Each photo must be a JPEG, PNG or WebP up to 2
                  MB.
                </p>
                {["licence", "id"].map((k) => (
                  <label className="label" key={k}>
                    {k === "id" ? "Identity document" : "Driving licence"}
                    <input
                      className="field"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      name={k}
                      required
                    />
                  </label>
                ))}
                <Link className="link" href="/policies/privacy" target="_blank">
                  Privacy policy
                </Link>
                <Button className="w-full" disabled={pending}>
                  <LockKeyhole size={17} />
                  Hold car & pay {rupees(price.total)}
                </Button>
                <p className="text-sm">
                  The car is held for 10 minutes. Confirmation follows verified payment.
                </p>
              </form>
            )}
          </section>
        )}
        {(notice || pending) && (
          <p role="status" className="panel">
            {pending ? "Checking…" : notice}
          </p>
        )}
      </div>
      <aside className="panel lg:sticky lg:top-28 space-y-3">
        {car.images.length > 0 && (
          <Image
            src={car.images[0]}
            alt={car.name}
            width={440}
            height={240}
            className="max-h-44 w-full object-contain"
          />
        )}
        <h2 className="text-2xl">{car.name}</h2>
        <p>{specifications(car)}</p>
        {price ? (
          <>
            <div className="space-y-2 py-3 border-y">
              {(["rental", "hours", "plan", "damage", "delivery", "discount"] as const).map((k, i) => (
                <div className="flex justify-between text-sm" key={k}>
                  <span>
                    {
                      [
                        "Rental",
                        "Extra hours",
                        "Distance plan",
                        "Damage pass",
                        "Delivery" + (distance ? " · " + distance + " km" : ""),
                        "Discount",
                      ][i]
                    }
                  </span>
                  <strong>
                    {k === "discount" ? "−" : ""}
                    {rupees(price[k])}
                  </strong>
                </div>
              ))}
            </div>
            <h3>Total {rupees(price.total)}</h3>
            <p>Deposit separately · {rupees(price.deposit)}</p>
          </>
        ) : (
          <p>{car.weekday ? "Check your dates for a full quote." : "Price on request"}</p>
        )}
        <p className="flex items-center gap-2 text-sm">
          <ShieldCheck size={18} />
          Payment through Razorpay
        </p>
      </aside>
    </div>
  )
}
