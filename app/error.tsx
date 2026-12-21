"use client"
import Link from "next/link"
import { Button } from "@/components/ui/button"
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="wrap page">
      <h1>We couldn’t load this page</h1>
      <p className="my-6">Please try again or contact our team for help with your trip.</p>
      <Button onClick={reset}>Try again</Button>
      <Link className="link ml-5" href="/contact">
        Contact us
      </Link>
    </div>
  )
}
