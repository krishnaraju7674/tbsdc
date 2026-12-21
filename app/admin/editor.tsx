"use client"
import { branches } from "@/config/site"
import Link from "next/link"
import Image from "next/image"
import { useActionState } from "react"
import { categories, fuels, gears, days, type Car } from "@/lib/fleet"
import { Button } from "@/components/ui/button"
import { saveCar, removeCar } from "./actions"

export function Editor({ car, photos }: { car?: Car; photos: string[] }) {
  const [error, action, saving] = useActionState(saveCar, "")
  return (
    <div className="mt-7 max-w-3xl">
      <form action={action} className="panel space-y-5">
        <h2 className="text-2xl">{car ? "Edit " + car.name : "Add a car"}</h2>
        <input type="hidden" name="id" value={car?.id ?? "new"} />
        <label className="label">
          Pickup branch
          <select className="field" name="branch" defaultValue={car?.branch} disabled={!!car}>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.city} · {b.area}
              </option>
            ))}
          </select>
        </label>
        {car && <input type="hidden" name="branch" value={car.branch} />}
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="label">
            Name
            <input className="field" name="name" required maxLength={70} defaultValue={car?.name} />
          </label>
          <label className="label">
            URL slug
            <input
              className="field"
              name="slug"
              required
              maxLength={80}
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              defaultValue={car?.slug}
            />
          </label>
          <label className="label">
            Colour
            <input
              className="field"
              name="colour"
              maxLength={30}
              required
              defaultValue={car?.colour ?? ""}
            />
          </label>
          <label className="label">
            Seats
            <input
              name="seats"
              type="number"
              className="field"
              min={2}
              max={20}
              required
              defaultValue={car?.seats ?? ""}
            />
          </label>
          {(
            [
              ["category", "Type", categories],
              ["fuel", "Fuel", fuels],
              ["transmission", "Transmission", gears],
            ] as const
          ).map(([key, label, options]) => (
            <label className="label" key={key}>
              {label}
              <select name={key} className="field" required defaultValue={car?.[key] ?? ""}>
                <option value="" disabled>
                  Choose {label}
                </option>
                {options.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
          ))}
        </div>
        <h3>Rates in rupees</h3>
        <p className="text-sm">
          Leave rates blank for enquiries. To use one daily rate, fill only the standard rate. Set a
          deposit of 0 only if you offer zero deposit.
        </p>
        <div className="grid sm:grid-cols-3 gap-4">
          {(
            [
              ["weekday", "Standard / 24 h"],
              ["weekend", "Weekend / 24 h"],
              ["deposit", "Deposit"],
            ] as const
          ).map(([key, title]) => (
            <label key={key} className="label">
              {title}
              <input
                type="number"
                className="field"
                min={key === "deposit" ? 0 : 0.01}
                max="9999999.99"
                step=".01"
                name={key}
                defaultValue={car?.[key] != null ? car[key] / 100 : ""}
              />
            </label>
          ))}
        </div>
        <fieldset>
          <legend className="font-semibold text-sm">Weekend days</legend>
          <div className="flex flex-wrap gap-x-4">
            {days.map((day, n) => (
              <label key={day} className="min-h-11 inline-flex gap-2 items-center text-sm">
                <input
                  type="checkbox"
                  name="weekendDays"
                  value={n}
                  defaultChecked={car?.weekendDays.includes(n)}
                />
                {day}
              </label>
            ))}
          </div>
        </fieldset>
        <h3>Public car photos</h3>
        {car?.sample && (
          <p>Sample draft. Verify the details and remove all illustrations before publishing.</p>
        )}
        <div className="flex gap-4 flex-wrap">
          {photos.map((src, i) => (
            <label className="text-sm" key={src}>
              <Image
                src={src}
                width={120}
                height={80}
                className="h-20 object-contain"
                alt={"Photo " + (i + 1)}
                unoptimized
              />
              <input type="checkbox" name="remove" value={car?.images[i]} /> Remove
            </label>
          ))}
        </div>
        <label className="label">
          Add one image per save · up to 4 MB
          <input
            type="file"
            className="field file:font-semibold file:mr-2"
            name="photo"
            accept="image/jpeg,image/png,image/webp"
          />
        </label>
        <div className="flex flex-wrap gap-5">
          <label>
            <input type="checkbox" name="featured" defaultChecked={car?.featured} /> Featured
          </label>
          <label>
            <input type="checkbox" name="published" defaultChecked={car?.published} /> Published
          </label>
        </div>
        {error && (
          <p className="text-red-700" role="alert">
            {error}
          </p>
        )}
        <div className="flex gap-3">
          <Button disabled={saving}>{saving ? "Saving…" : "Save car"}</Button>
          <Button variant="outline" asChild>
            <Link href="/admin">Close</Link>
          </Button>
        </div>
      </form>
      {car && (
        <form action={removeCar} className="panel mt-6 flex items-center gap-4 flex-wrap">
          <input type="hidden" name="id" value={car.id} />
          <label>
            <input type="checkbox" name="confirm" required /> Permanently delete this car
          </label>
          <Button variant="destructive">Delete car</Button>
        </form>
      )}
    </div>
  )
}
