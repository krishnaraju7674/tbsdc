import Link from "next/link"
import { CarFront } from "lucide-react"
import { pageMeta } from "@/lib/meta"
import { verifiedPhone } from "@/lib/customer"
import { site } from "@/config/site"
import { ContactButtons } from "@/components/header"
import { contacts, customerReady } from "@/lib/env"
import { Login } from "../account/login"
import { OwnerForm } from "./form"
export const dynamic = "force-dynamic"
export const metadata = pageMeta(
  "Attach your car",
  "Send a vehicle enquiry to our self-drive rental team for review.",
  "/attach-car",
)
export default async function Attach() {
  const phone = await verifiedPhone()
  return (
    <section className="wrap page grid md:grid-cols-2 gap-8 lg:gap-16 items-start">
      <div className="space-y-5">
        <div className="rounded-2xl bg-tint p-4 w-fit text-primary">
          <CarFront size={36} />
        </div>
        <p className="kicker">For car owners</p>
        <h1>Attach your car</h1>
        <p className="text-lg max-w-lg">
          Interested in adding your car to our self-drive fleet? Share your car’s make, model and year.
        </p>
        <p>
          The team will review your enquiry privately. Your car stays off the public fleet until a
          separate listing is approved.
        </p>
        <p>No documents or registration number are needed for this enquiry.</p>
        <Link className="link" href="/policies/privacy">
          Privacy policy →
        </Link>
      </div>
      {!site.onlineBooking ? (
        <div className="panel space-y-4">
          <h2>Speak to the team</h2>
          <p>Send your vehicle details on WhatsApp or call us to discuss your car.</p>
          <ContactButtons numbers={contacts} />
        </div>
      ) : customerReady && !phone ? (
        <Login ready owner />
      ) : (
        <OwnerForm id={crypto.randomUUID()} phone={phone} />
      )}
    </section>
  )
}
