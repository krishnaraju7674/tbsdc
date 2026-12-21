import { AreaMap } from "./map"
import Link from "next/link"
import { Plus, ArrowUpRight, MapPin, Clock3 } from "lucide-react"
import { site, branches, faq, navigation, address, directions } from "@/config/site"
import { demo } from "@/lib/env"

export function Footer() {
  return (
    <footer className="bg-foreground text-white">
      <div className="wrap grid md:grid-cols-[1.5fr_1fr_1fr] gap-7 py-11 text-sm leading-7">
        <div>
          <span className="text-lg font-bold">{site.name}</span>
          <p className="max-w-xs text-gray-300 mt-2">{address}</p>
          <div className="flex gap-2 items-center mt-3">
            <Clock3 size={16} />
            {site.hours}
          </div>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-1 md:flex-col items-start">
          {branches.map((b) => (
            <Link className="hover:underline" key={b.id} href={"/cities/" + b.id}>
              Cars in {b.city}
            </Link>
          ))}
          <Link className="hover:underline" href="/attach-car">
            Attach your car
          </Link>
          {navigation.map(([label, url]) => (
            <Link className="hover:underline" key={url} href={url}>
              {label}
            </Link>
          ))}
        </nav>
        <nav aria-label="Policies" className="grid gap-1 content-start">
          {Object.entries(site.policies).map(([url, p]) => (
            <Link className="hover:underline" href={"/policies/" + url} key={url}>
              {p.label}
            </Link>
          ))}
        </nav>
        {demo && (
          <div className="md:col-span-3 border-t border-white/20 text-gray-300 pt-4">
            Preview · Sample fleet and illustrative photos. No reservations or payments are taken here.
          </div>
        )}
      </div>
    </footer>
  )
}
export function FAQ() {
  return (
    <section className="wrap py-12 sm:py-16 defer-layout">
      <h2 className="mb-5">Frequently asked questions</h2>
      {faq.map(([q, a]) => (
        <details key={q} className="group border-b">
          <summary className="font-semibold py-5 flex justify-between gap-3 items-center">
            {q}
            <Plus size={20} className="text-primary group-open:rotate-45 shrink-0" />
          </summary>
          <p className="max-w-3xl pb-5">{a}</p>
        </details>
      ))}
    </section>
  )
}
export function Location() {
  return (
    <section className="wrap pb-14 grid md:grid-cols-[.75fr_1.25fr] gap-6 items-center">
      <div>
        <MapPin className="text-primary mb-3" size={26} />
        <h2>Find us in {site.locality}</h2>
        <p className="mt-3 max-w-xs">{address}</p>
        <p className="mt-3">{site.hours}</p>
        <a target="_blank" rel="noreferrer" className="link" href={directions}>
          Get directions <ArrowUpRight size={17} />
        </a>
      </div>
      <AreaMap />
    </section>
  )
}
