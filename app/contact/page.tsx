import { site, pickup } from "@/config/site"
import { Location } from "@/components/info"
import { contacts } from "@/lib/env"
import { ContactButtons } from "@/components/header"
import { pageMeta } from "@/lib/meta"
export const metadata = pageMeta(
  "Contact & directions",
  "Get directions and booking help for " + site.name + " in " + pickup + ".",
  "/contact",
)
export default function Contact() {
  return (
    <>
      <div className="wrap py-12">
        <h1>Contact us</h1>
        <p className="max-w-xl mt-4">
          For a rental enquiry, include your preferred car and pickup and return times.
        </p>
        {contacts.call && (
          <a className="link mt-4 text-xl" href={"tel:+" + contacts.call}>
            +{contacts.call.replace(/^(91)(\d{5})(\d{5})$/, "$1 $2 $3")}
          </a>
        )}
        {contacts.call || contacts.whatsapp ? (
          <ContactButtons className="max-w-sm mt-5" numbers={contacts} />
        ) : (
          <p className="mt-4 font-medium">Phone and WhatsApp details haven’t been published yet.</p>
        )}
      </div>
      <Location />
    </>
  )
}
