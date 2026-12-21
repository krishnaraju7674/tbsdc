import { site, pickup } from "@/config/site"
import { Location } from "@/components/info"
import { pageMeta } from "@/lib/meta"
import Link from "next/link"
export const metadata = pageMeta(
  "About us",
  "Meet " + site.name + ", based in " + pickup + " and open 24 hours.",
  "/about",
)
export default function About() {
  return (
    <>
      <div className="wrap py-12">
        <p className="kicker">About us</p>
        <h1>{site.name}</h1>
        <p className="max-w-2xl mt-6">
          We’re a self-drive car rental business in {pickup}. Our location is open 24 hours. Planning a
          trip in {site.city}? Choose the kind of car you need and contact us with your dates to arrange
          your pickup.
        </p>
        <Link href="/cars" className="link mt-4">
          Explore our cars →
        </Link>
      </div>
      <Location />
    </>
  )
}
