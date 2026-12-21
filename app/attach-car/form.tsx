"use client"
import { useActionState } from "react"
import { CheckCircle2 } from "lucide-react"
import { branches } from "@/config/site"
import { Button } from "@/components/ui/button"
import { submitLead } from "./actions"
export function OwnerForm({ id, phone }: { id: string; phone: string | null }) {
  const [message, action, pending] = useActionState(submitLead, "")
  if (message === "saved")
    return (
      <div role="status" className="panel space-y-4">
        <CheckCircle2 className="text-primary" size={40} />
        <h2>Enquiry received</h2>
        <p>Our team can now review your car details and contact you on your verified number.</p>
      </div>
    )
  return (
    <form action={action} className="panel space-y-4">
      <h2>Tell us about your car</h2>
      {phone ? (
        <p>Verified number ending in {phone.slice(-4)}</p>
      ) : (
        <p>Preview only. Submissions are disabled.</p>
      )}
      <fieldset className="space-y-4" disabled={!phone || pending}>
        <input type="hidden" name="id" value={id} />
        <label className="label">
          Your name
          <input
            className="field"
            name="name"
            autoComplete="name"
            required
            minLength={2}
            maxLength={80}
          />
        </label>
        <label className="label">
          Pickup city
          <select className="field" name="branch" required>
            {branches.map((b) => (
              <option value={b.id} key={b.id}>
                {b.city} · {b.area}
              </option>
            ))}
          </select>
        </label>
        <label className="label">
          Car make and model
          <input className="field" name="model" minLength={2} maxLength={100} required />
        </label>
        <label className="label">
          Model year
          <input
            className="field"
            name="year"
            inputMode="numeric"
            pattern="[0-9]{4}"
            maxLength={4}
            required
          />
        </label>
        <label className="flex gap-3 items-start text-sm">
          <input className="size-5 shrink-0" type="checkbox" name="consent" required /> I agree to share
          these details with the rental team and be contacted about this car.
        </label>
        <Button className="w-full" size="lg" disabled={!phone || pending}>
          {pending ? "Sending…" : "Submit enquiry"}
        </Button>
      </fieldset>
      {message && <p role="alert">{message}</p>}
    </form>
  )
}
