import Link from "next/link"
import { site } from "@/config/site"
import { fleet } from "@/lib/inventory"
import { rupees, halfDayRate, days } from "@/lib/fleet"
import { pageMeta } from "@/lib/meta"
import { Plans } from "@/components/plans"
export const metadata = pageMeta(
  "Rental pricing",
  "Compare daily rates, deposit details and kilometre options for rentals in " + site.city + ".",
  "/pricing",
)
export const dynamic = "force-dynamic"
export default async function Pricing() {
  const cars = await fleet()
  return (
    <div className="wrap page">
      <h1>Rental pricing</h1>
      <p className="my-4 max-w-2xl">
        Compare 12-hour and 24-hour rates. Check the full quote for your dates with our team, including
        extra hours and the deposit.
      </p>
      {cars.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border my-7">
          <table className="w-full text-sm text-left [&_td]:p-4 [&_th]:p-4">
            <thead className="bg-muted">
              <tr>
                <th>Car</th>
                <th>12 hours</th>
                <th>24 hours</th>
                <th>Weekend / 24 h</th>
                <th>Deposit</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {cars.map((c) => (
                <tr key={c.id}>
                  <th scope="row">
                    <Link href={"/cars/" + c.slug} className="text-primary hover:underline">
                      {c.name}
                    </Link>
                    {c.sample && <span className="block font-normal text-xs">Sample</span>}
                  </th>
                  <td>{halfDayRate(c) === null ? "On request" : rupees(halfDayRate(c)!)}</td>
                  <td>{c.weekday ? rupees(c.weekday) : "On request"}</td>
                  <td>
                    {c.weekend
                      ? rupees(c.weekend) +
                        " (" +
                        c.weekendDays.map((i) => days[i].slice(0, 3)).join(", ") +
                        ")"
                      : c.weekday
                        ? "Same rate"
                        : "On request"}
                  </td>
                  <td>{c.deposit !== null ? rupees(c.deposit) : "Confirm"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Plans />
    </div>
  )
}
