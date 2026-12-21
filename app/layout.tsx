import type { Metadata } from "next"
import localFont from "next/font/local"
import { site } from "@/config/site"
import { demo, origin, contacts } from "@/lib/env"
import { Header, MobileContacts } from "@/components/header"
import { Footer } from "@/components/info"
import { Suspense } from "react"
import "./globals.css"

const manrope = localFont({
  src: "../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2",
  weight: "200 800",
  variable: "--font-manrope",
})
const inter = localFont({
  src: "../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-inter",
})
export const metadata: Metadata = {
  metadataBase: origin,
  title: { default: site.name, template: "%s | " + site.name },
  icons: { icon: site.logo },
  robots: demo ? { index: false, follow: false } : undefined,
  openGraph: {
    images: [{ url: site.hero, alt: "Illustrative car in " + site.city }],
    siteName: site.name,
    type: "website",
    locale: "en_IN",
  },
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en-IN"
      className={manrope.variable + " " + inter.variable}
      style={
        {
          "--brand": site.colors.primary,
          "--brand-hover": site.colors.hover,
          "--ink": site.colors.ink,
          "--tint": site.colors.tint,
          "--whatsapp": site.colors.whatsapp,
        } as React.CSSProperties
      }
    >
      <body>
        <a
          className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-white focus:p-4"
          href="#main"
        >
          Skip to content
        </a>
        <Suspense fallback={<div className="h-18" />}>
          <Header numbers={contacts} />
        </Suspense>
        <main id="main">{children}</main>
        <Footer />
        <Suspense>
          <MobileContacts numbers={contacts} />
        </Suspense>
      </body>
    </html>
  )
}
