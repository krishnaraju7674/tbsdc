import Link from "next/link"
import { ArrowRight, BookOpen } from "lucide-react"
import { content, pathOf } from "@/lib/content"
import { pageMeta } from "@/lib/meta"
export const metadata = pageMeta(
  "Rental guides & blog",
  "Plan your self-drive trip with local pickup tips, kilometre plans and rental guides.",
  "/blog",
)
export const dynamic = "force-dynamic"
export default async function Blog() {
  const posts = await content("post")
  return (
    <div className="wrap page">
      <p className="kicker">Blog</p>
      <h1>Rental guides</h1>
      <div className="grid-cars mt-8">
        {posts.map((p) => (
          <Link className="panel hover:border-primary flex flex-col gap-4" href={pathOf(p)} key={p.slug}>
            <BookOpen className="text-primary" />
            <h2 className="text-2xl">{p.title}</h2>
            <p>{p.summary}</p>
            <span className="link mt-auto">
              Read guide <ArrowRight size={17} />
            </span>
          </Link>
        ))}
      </div>
      {!posts.length && <p>There are no guides published yet.</p>}
    </div>
  )
}
