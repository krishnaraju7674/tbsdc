// Public business details. Never place keys or database URLs here.
export const site = {
  productionUrl: "https://tb-self-drives.vercel.app",
  onlineBooking: false,
  mainContact: "919392674485",
  name: "Tulja Bhavani Self Drive Cars",
  brand: "Tulja Bhavani",
  tagline: "Self Drive Cars",
  logo: "/mark.svg",
  hero: "/hyderabad.webp",
  heroMobile: "/hyderabad-mobile.webp",
  heroMobileAvif: "/hyderabad-mobile.avif",
  featuredCount: 5,
  fleet: [
    {
      name: "Mahindra Thar",
      slug: "mahindra-thar",
      fuel: "Petrol",
      transmission: "Manual",
      modelYear: 2026,
      bookingContact: "919392674485",
      category: "SUV",
      colour: "Black",
      daily: 3500,
      halfDay: 2500,
      seats: null,
      photos: ["thar", "thar-side", "thar-cabin", "thar-seats"],
    },
    {
      name: "Maruti Suzuki Baleno",
      slug: "maruti-suzuki-baleno",
      fuel: "Petrol",
      transmission: "Manual",
      modelYear: 2026,
      bookingContact: "919392674485",
      category: "Hatchback",
      colour: "Blue",
      daily: 2200,
      halfDay: 1300,
      seats: 5,
      photos: ["baleno", "baleno-front", "baleno-side", "baleno-cabin"],
    },
    {
      name: "Toyota Glanza",
      slug: "toyota-glanza",
      fuel: "Petrol",
      transmission: "Manual",
      modelYear: 2026,
      bookingContact: "916303485913",
      category: "Hatchback",
      colour: "White",
      daily: 2200,
      halfDay: 1300,
      seats: 5,
      photos: ["glanza", "glanza-rear"],
    },
    {
      name: "Maruti Suzuki Swift",
      slug: "maruti-suzuki-swift",
      fuel: "Petrol",
      transmission: "Manual",
      modelYear: 2023,
      bookingContact: "919989631159",
      category: "Hatchback",
      colour: "Grey",
      daily: 2200,
      halfDay: 1300,
      seats: 5,
      photos: ["swift", "swift-close"],
    },
    {
      name: "Maruti Suzuki Baleno 2",
      slug: "maruti-suzuki-baleno-2",
      fuel: "Petrol",
      transmission: "Manual",
      modelYear: 2026,
      bookingContact: "919493801198",
      category: "Hatchback",
      colour: null,
      daily: 2200,
      halfDay: 1300,
      seats: 5,
      photos: ["baleno-two", "baleno-two-front", "baleno-two-rear", "baleno-two-side"],
    },
  ] as const,
  colors: { primary: "#007654", hover: "#005f45", ink: "#111e29", tint: "#e7f7f1", whatsapp: "#087d45" },
  city: "Hyderabad",
  locality: "Nagaram",
  district: "Secunderabad",
  state: "Telangana",
  postcode: "500083",
  country: "India",
  hours: "Open 24 hours",
  timezone: "Asia/Kolkata",
  currency: "INR",
  bucket: "car-photos",
  pickupMap: {
    url: "https://maps.app.goo.gl/BoCK3QciaytNa83g8",
    latitude: 17.4895687,
    longitude: 78.6101532,
  },
  // The three options in the brief are enquiry topics until rates are supplied.
  plans: ["120 km", "300 km", "Unlimited km"],
  offers: [] as { title: string; description: string }[],
  policies: {
    "cancellation-and-refund": {
      label: "Cancellation & refunds",
      prompt: "cancellation deadlines, refund amounts and processing times",
      body: "",
    },
    terms: {
      label: "Rental terms",
      prompt: "driver eligibility, security deposit, permitted travel and return conditions",
      body: "",
    },
    privacy: {
      label: "Privacy",
      prompt: "how your contact details and documents are used, stored and deleted",
      body: "",
    },
    "documents-required": {
      label: "Documents required",
      prompt: "which documents to bring and how they will be verified",
      body: "",
    },
  },
}

export const pickup = [site.locality, site.district].join(", ")
export type Branch = {
  id: string
  city: string
  area: string
  map: { latitude: number; longitude: number; url: string }
}
export const branches: readonly Branch[] = [
  { id: "hyderabad", city: site.city, area: pickup, map: site.pickupMap },
]
export const primary = branches[0]
export function branchFor(id: string) {
  const branch = branches.find((b) => b.id === id)
  if (!branch) throw Error("Unknown pickup branch")
  return branch
}
export const address = [pickup, site.state + " " + site.postcode, site.country].join(", ")
export const directions = site.pickupMap.url
const pin = [site.pickupMap.latitude, site.pickupMap.longitude].join(",")
export const mapSrc = "https://maps.google.com/maps?q=" + encodeURIComponent(pin) + "&z=17&output=embed"

export const navigation = [
  ["Home", "/"],
  ["Our cars", "/cars"],
  ["Offers", "/offers"],
  ["Pricing", "/pricing"],
  ["Blog", "/blog"],
  ["About us", "/about"],
  ["Contact", "/contact"],
  ...(site.onlineBooking ? ([["My trips", "/account"]] as const) : []),
] as const

export const faq = [
  [
    "Where can I pick up a car?",
    "Our location is " + address + ". Use the map below for the exact pickup point.",
  ],
  [
    "Can I collect a car at night?",
    "Our " +
      site.locality +
      " location is open 24 hours. Ask the team to confirm your car and pickup time.",
  ],
  [
    "How do I check a car for my dates?",
    "Choose a car and your pickup and return times. Send your dates on WhatsApp or call us to confirm availability and the total price.",
  ],
  [
    "What’s included in a quote?",
    "Ask for the 24-hour rate, kilometre allowance, deposit and any delivery, damage cover or late return charges for your dates.",
  ],
] as const
