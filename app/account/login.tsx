"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { otp } from "../book/actions"
import { Button } from "@/components/ui/button"
export function Login({ ready, owner = false }: { ready: boolean; owner?: boolean }) {
  const router = useRouter(),
    [phone, setPhone] = useState(""),
    [sent, setSent] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(false)
  return (
    <form
      className="panel space-y-4"
      onSubmit={async (e) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        setBusy(true)
        setError(false)
        try {
          if (!(await otp(phone, sent ? String(data.get("code")) : undefined))) setError(true)
          else if (sent) router.refresh()
          else setSent(true)
        } catch {
          setError(true)
        } finally {
          setBusy(false)
        }
      }}
    >
      <h2>Sign in by phone</h2>
      <label className="label">
        {owner ? "Owner" : "Booking"} mobile number (+91)
        <input
          className="field"
          value={phone}
          inputMode="tel"
          autoComplete="tel-national"
          pattern="[0-9]{10}"
          maxLength={10}
          required
          readOnly={sent}
          disabled={!ready || busy}
          onChange={(e) => setPhone(e.target.value)}
        />
      </label>
      {sent && (
        <label className="label">
          Six-digit SMS code
          <input
            className="field"
            name="code"
            inputMode="numeric"
            pattern="[0-9]{6}"
            autoComplete="one-time-code"
            required
          />
        </label>
      )}
      <Button disabled={!ready || busy}>
        {busy ? "Please wait…" : sent ? "Verify code" : "Send code"}
      </Button>
      {sent && (
        <button className="link ml-4" type="button" disabled={busy} onClick={() => setSent(false)}>
          Start again
        </button>
      )}
      {!ready && <p>Phone sign-in is unavailable in this preview.</p>}
      {error && <p role="alert">Check your details and try again in a minute.</p>}
    </form>
  )
}
export function Print() {
  return <Button onClick={() => window.print()}>Print or save PDF</Button>
}
