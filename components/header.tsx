"use client"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { Menu, X, Phone, MapPin } from "lucide-react"
import { createContext, useContext, useEffect, useState } from "react"
import * as Dialog from "@radix-ui/react-dialog"
import { directions, navigation, site, pickup } from "@/config/site"
import { enquiry, type Trip } from "@/lib/trip"
import { Button, buttonVariants } from "./ui/button"
import { cn } from "@/lib/utils"

export type Numbers = { call: string; whatsapp: string }
function WhatsAppIcon() {
  return (
    <svg width="21" height="21" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
      <path
        fillRule="evenodd"
        d="M12 1a10.9 10.9 0 0 0-9.5 16.2L1 23l6-1.5A10.95 10.95 0 1 0 12 1zm0 2a9 9 0 1 1-4.6 16.7l-.35-.19-3.3.82.87-3.23-.21-.34A9 9 0 0 1 12 3z"
      />
      <path d="M8 6.7c-.35 0-.65.14-.95.48-.9.98-1.35 2.32-.18 4.32 1.67 3.1 4.14 5.15 7.52 5.82 1.45.29 3.18-.7 3.35-2.04.05-.42.11-.65-.25-.85l-2.46-1.2c-.26-.1-.5-.08-.72.21l-.94 1.13c-.18.19-.35.23-.64.1a8 8 0 0 1-3.58-3.06c-.18-.29-.11-.49.02-.64l.75-.92c.16-.22.17-.41.06-.68L8.96 7c-.14-.3-.35-.3-.96-.3Z" />
    </svg>
  )
}
export function ContactButtons({
  numbers,
  car,
  trip = {},
  className,
}: {
  numbers: Numbers
  car?: string
  trip?: Trip
  className?: string
}) {
  const owner = usePathname() === "/attach-car"
  const [notice, setNotice] = useState<"whatsapp" | "call" | null>(null)
  return (
    <div className={cn("flex gap-2.5 [&>*]:flex-1", className)}>
      {(["whatsapp", "call"] as const).map((kind) => {
        const wa = kind === "whatsapp",
          label = wa ? "WhatsApp" : "Call us"
        const style = cn(
          buttonVariants({ variant: wa ? "default" : "outline" }),
          "rounded-[10px] whitespace-nowrap",
          !wa && "text-primary border-primary/55 hover:bg-tint",
        )
        const contents = (
          <>
            {wa ? <WhatsAppIcon /> : <Phone size={17} strokeWidth={2.4} />}
            {label}
          </>
        )
        const number = numbers[kind]
        if (number)
          return (
            <a
              key={kind}
              className={style}
              href={
                wa
                  ? "https://wa.me/" +
                    number +
                    "?text=" +
                    encodeURIComponent(
                      owner
                        ? "Hi " +
                            site.brand +
                            "! I would like to enquire about attaching my car to your fleet."
                        : enquiry(car, trip),
                    )
                  : "tel:+" + number
              }
            >
              {contents}
            </a>
          )
        return (
          <button
            key={kind}
            type="button"
            className={style}
            aria-haspopup="dialog"
            onClick={() => setNotice(kind)}
          >
            {contents}
          </button>
        )
      })}
      {notice && (
        <Dialog.Root
          open
          onOpenChange={(open) => {
            if (!open) setNotice(null)
          }}
        >
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-950/40" />
            <Dialog.Content className="panel fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-sm z-50">
              <Dialog.Title className="text-xl">
                {notice === "whatsapp" ? "WhatsApp" : "Phone"} contact
              </Dialog.Title>
              <Dialog.Description className="mt-3 text-sm">
                Our {notice === "whatsapp" ? "WhatsApp" : "phone"} number hasn’t been published yet. You
                can find us in {pickup}.
              </Dialog.Description>
              <a href={directions} target="_blank" rel="noreferrer" className="link mt-3">
                <MapPin size={17} />
                Open in Google Maps
              </a>
              <Dialog.Close
                className="absolute right-3 top-3 grid size-11 place-items-center"
                aria-label="Close"
              >
                <X size={19} />
              </Dialog.Close>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      )}
    </div>
  )
}
type Selection = { car?: string; trip?: Trip }
const CurrentEnquiry = createContext<Selection>({})
const SetEnquiry = createContext<(v: Selection) => void>(() => {})
export function EnquiryProvider({ children }: { children: React.ReactNode }) {
  const [selection, update] = useState<Selection>({})
  return (
    <SetEnquiry.Provider value={update}>
      <CurrentEnquiry.Provider value={selection}>{children}</CurrentEnquiry.Provider>
    </SetEnquiry.Provider>
  )
}
// Share the server-validated dates and exact vehicle name with both sticky contact bars.
export function EnquirySelection({ car, trip }: Selection) {
  const update = useContext(SetEnquiry)
  const area = trip?.area,
    start = trip?.start,
    end = trip?.end
  useEffect(() => {
    update({ car, trip: { start, end, area } })
    return () => update({})
  }, [update, car, start, end, area])
  return null
}
function ContextContacts({ numbers }: { numbers: Numbers }) {
  const selection = useContext(CurrentEnquiry)
  return <ContactButtons numbers={numbers} {...selection} />
}
export function Header({ numbers }: { numbers: Numbers }) {
  const path = usePathname()
  const [menu, setMenu] = useState(false)
  function links() {
    return navigation.map(([label, href]) => {
      const active = path === href || path.startsWith(href + "/")
      return (
        <Link
          href={href}
          key={href}
          onClick={() => setMenu(false)}
          aria-current={active ? "page" : undefined}
          className={cn(
            "flex min-h-11 items-center hover:text-primary font-semibold relative md:text-[13px] xl:text-[15px]",
            active &&
              "text-primary lg:after:absolute lg:after:h-[3px] lg:after:rounded-full lg:after:bg-primary lg:after:bottom-0 lg:after:w-full",
          )}
        >
          {label}
        </Link>
      )
    })
  }
  return (
    <header className="sticky top-0 z-40 bg-white border-b border-black/5">
      <div className="wrap flex h-[68px] lg:h-[82px] items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2 shrink-0" aria-label={site.name + " home"}>
          <Image src={site.logo} alt="" width={60} height={40} className="w-12 xl:w-[60px]" />
          <span className="leading-none">
            <span className="brand-title block text-[21px] xl:text-[24px]">{site.brand}</span>
            <span className="block text-primary uppercase tracking-[.21em] text-[10px] xl:text-[11px] font-extrabold mt-1">
              {site.tagline}
            </span>
          </span>
        </Link>
        <nav
          aria-label="Main navigation"
          className="hidden xl:flex gap-5 items-center whitespace-nowrap"
        >
          {links()}
        </nav>
        <div className="hidden md:block ml-auto xl:ml-0">
          <ContextContacts numbers={numbers} />
        </div>
        <Dialog.Root open={menu} onOpenChange={setMenu}>
          <Dialog.Trigger asChild>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Open menu"
              className="xl:hidden text-foreground"
            >
              <Menu size={26} />
            </Button>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-950/40" />
            <Dialog.Content
              className="fixed z-50 right-0 top-0 bg-white h-dvh p-6 w-[85%] max-w-xs"
              aria-describedby={undefined}
            >
              <Dialog.Title className="flex justify-between items-center mb-5">
                {site.brand}
                <Dialog.Close aria-label="Close menu" className="size-11 grid place-items-center">
                  <X />
                </Dialog.Close>
              </Dialog.Title>
              <nav className="grid divide-y" aria-label="Mobile navigation">
                {links()}
              </nav>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </header>
  )
}
export function MobileContacts({ numbers }: { numbers: Numbers }) {
  return (
    <div className="fixed md:hidden z-40 inset-x-0 bottom-0 bg-white px-4 pt-3 pb-[calc(.75rem+env(safe-area-inset-bottom))] shadow-[0_-3px_12px_#0001]">
      <ContextContacts numbers={numbers} />
    </div>
  )
}
