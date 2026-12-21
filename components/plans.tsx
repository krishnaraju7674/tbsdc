import Link from "next/link"
import { site } from "@/config/site"
export function Plans() {
  return (
    <div className="space-y-5 mt-10">
      <h2>What to ask about</h2>
      <div className="grid md:grid-cols-3 gap-4">
        {[
          [
            "Kilometre plans",
            "Ask which plans are available for your car (" +
              site.plans.join(", ") +
              ") and what extra kilometres cost.",
          ],
          [
            "Deposit & damage cover",
            "Confirm the refundable amount, whether a zero-deposit option or damage pass is available and what it covers.",
          ],
          [
            "Delivery & return",
            "Share the delivery address for a distance-based quote. Ask about grace periods, extra hours and late fees.",
          ],
        ].map(([title, body]) => (
          <section className="panel" key={title}>
            <h3>{title}</h3>
            <p className="mt-3 text-sm">{body}</p>
          </section>
        ))}
      </div>
      <Link className="link" href="/contact">
        Contact our team →
      </Link>
    </div>
  )
}
