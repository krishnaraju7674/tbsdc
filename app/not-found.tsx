import Link from "next/link"
export default function NotFound() {
  return (
    <section className="wrap page">
      <h1>Page not found</h1>
      <Link className="link mt-5" href="/cars">
        Browse cars →
      </Link>
    </section>
  )
}
