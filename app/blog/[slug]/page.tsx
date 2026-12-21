import { notFound } from "next/navigation"
import Link from "next/link"
import { content, pathOf } from "@/lib/content"
import { pageMeta } from "@/lib/meta"
import { ArticleText, Areas } from "@/components/guides"
import { Structured } from "@/components/structured"
import { site } from "@/config/site"
import { origin } from "@/lib/env"
import { Button } from "@/components/ui/button"
export const dynamic = "force-dynamic"
type Props = { params: Promise<{ slug: string }> }
async function load({ params }: Props) {
  const { slug } = await params
  return (await content("post")).find((p) => p.slug === slug) ?? notFound()
}
export async function generateMetadata(props: Props) {
  const p = await load(props)
  return pageMeta(p.title, p.summary, pathOf(p))
}
export default async function Post(props: Props) {
  const p = await load(props)
  return (
    <div className="pb-14">
      <article className="wrap page max-w-3xl break-words">
        <Structured
          data={{
            "@type": "BlogPosting",
            headline: p.title,
            description: p.summary,
            author: { "@type": "Organization", name: site.name },
            dateModified: p.updated?.toISOString(),
            url: new URL(pathOf(p), origin).href,
          }}
        />
        <Link className="link mb-4" href="/blog">
          ← All guides
        </Link>
        <h1>{p.title}</h1>
        <p className="text-lg my-6 border-b pb-6">{p.summary}</p>
        <ArticleText body={p.body} />
        <Button asChild className="mt-8">
          <Link href="/cars">Explore cars</Link>
        </Button>
      </article>
      <Areas />
    </div>
  )
}
