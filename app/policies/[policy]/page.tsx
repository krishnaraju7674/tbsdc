import { notFound } from "next/navigation"
import Link from "next/link"
import { site } from "@/config/site"
import { pageMeta } from "@/lib/meta"
type Props = { params: Promise<{ policy: string }> }
function policy(key: string) {
  if (!Object.hasOwn(site.policies, key)) notFound()
  return site.policies[key as keyof typeof site.policies]
}
export function generateStaticParams() {
  return Object.keys(site.policies).map((policy) => ({ policy }))
}
export async function generateMetadata({ params }: Props) {
  const key = (await params).policy,
    p = policy(key)
  return {
    ...pageMeta(p.label, "Information on " + p.prompt + " for " + site.name + ".", "/policies/" + key),
    ...(!p.body ? { robots: { index: false, follow: true } } : {}),
  }
}
export default async function Policy({ params }: Props) {
  const p = policy((await params).policy)
  return (
    <div className="wrap page">
      <p className="kicker">Policies</p>
      <h1>{p.label}</h1>
      <div className="mt-7 max-w-2xl">
        {p.body ? (
          <p className="whitespace-pre-wrap">{p.body}</p>
        ) : (
          <div className="panel">
            <h2 className="text-xl">Details pending publication</h2>
            <p className="mt-3">Before making plans, ask our team about {p.prompt}.</p>
          </div>
        )}
        <Link href="/contact" className="link mt-4">
          Contact our team →
        </Link>
      </div>
    </div>
  )
}
