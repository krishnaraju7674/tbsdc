"use client"
import Script from "next/script"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { site } from "@/config/site"
declare global {
  interface Window {
    Razorpay: new (options: object) => { open: () => void }
  }
}
export function Pay({
  order,
  amount,
  expires,
  publicKey,
}: {
  order: string
  amount: number
  expires: number
  publicKey: string
}) {
  const router = useRouter()
  const [loaded, load] = useState(false),
    [waiting, wait] = useState(false),
    [left, set] = useState<number>()
  useEffect(() => {
    const clock = setInterval(() => set(Math.max(0, Math.ceil((expires - Date.now()) / 1000))), 1000)
    const poll = setInterval(() => router.refresh(), 5000)
    return () => {
      clearInterval(clock)
      clearInterval(poll)
    }
  }, [expires, router])
  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" onReady={() => load(true)} />
      <p>
        {waiting
          ? "Waiting for verified payment. This page updates automatically."
          : left !== undefined
            ? "Hold time remaining " + Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0")
            : "Preparing checkout…"}
      </p>
      <Button
        disabled={!loaded || waiting || !left}
        onClick={() =>
          new window.Razorpay({
            key: publicKey,
            order_id: order,
            amount,
            currency: "INR",
            name: site.name,
            timeout: left,
            handler: () => {
              wait(true)
              router.refresh()
            },
          }).open()
        }
      >
        Pay securely with Razorpay
      </Button>
    </>
  )
}
