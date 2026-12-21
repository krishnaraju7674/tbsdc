import { site, pickup } from "./site"
import type { pages } from "../db/community"

function area(
  slug: string,
  title: string,
  summary: string,
  body: string,
  question: string,
  answer: string,
  published = false,
) {
  return { slug, title, summary, body, question, answer, kind: "area" as const, published }
}
function post(slug: string, title: string, summary: string, body: string) {
  return { slug, title, summary, body, kind: "post" as const, published: true }
}
export const guides: (typeof pages.$inferInsert)[] = [
  area(
    "nagaram",
    site.locality,
    "Collect your car in " + pickup + ". Use the exact map pin to plan the last part of your journey.",
    "Our pickup location is open 24 hours. Choose the time you expect to reach the pin, then check the return time against your plans for the last day.\n\nIf several people are travelling, decide where the rest of the group will meet the driver. That extra stop can affect both your kilometre plan and the time you need.",
    "Where should I meet the team in Nagaram?",
    "Use the pickup pin linked on this page. Save it before leaving so you can find the same point on your return.",
    true,
  ),
  area(
    "secunderabad",
    site.district,
    "Arriving by train in Secunderabad? Plan the journey from the station to the Nagaram pickup point before choosing a rental time.",
    "Choose a pickup time that allows for collecting luggage and travelling from the station. If your group arrives on different trains, choose a meeting point before the person driving leaves for Nagaram.\n\nFor a return train, work backwards from departure. Include time for the car handover and the separate trip back to the station.",
    "Is the pickup at Secunderabad railway station?",
    "The listed pickup point is in Nagaram. For a different address, check the delivery option during booking.",
    true,
  ),
  area(
    "hyderabad",
    site.city,
    "Plan a Hyderabad city drive or an outstation trip with pickup in Nagaram. Compare cars for the number of passengers and the route you have in mind.",
    "List your stops in order, including travel back to Nagaram. If you plan to spend most of the day in the city, consider the parking space at your destination when comparing cars.\n\nFor a longer drive, compare the included kilometres with a round-trip estimate. Look at both the start and end times before choosing a daily rate.",
    "How do I compare available cars in Hyderabad?",
    "Enter your dates here, then filter by transmission, seats and fuel. The fleet uses the same pickup location for all these trips.",
    true,
  ),
  area(
    "ecil",
    "ECIL",
    "Meeting friends around ECIL before a weekend drive? Plan the pickup and your first passenger stop separately.",
    "The driver can collect the car in Nagaram before meeting the group. Count the journey to ECIL and the return to Nagaram when estimating kilometres. For a full car, check luggage capacity with the team before booking.",
    "Can I choose ECIL as a second branch?",
    "The only listed branch is in Nagaram. Check address delivery separately at checkout.",
  ),
  area(
    "as-rao-nagar",
    "AS Rao Nagar",
    "Planning errands around AS Rao Nagar? Build the trip around the last time you need the car, including the drive back to Nagaram.",
    "For several short stops, add up the full route before picking a distance plan. Allow time to park and load purchases. A larger vehicle may suit a group, but check access to your final stop before choosing it.",
    "How do I check delivery to my building?",
    "If delivery is enabled, enter the complete address at checkout to check the route and charge.",
  ),
  area(
    "uppal",
    "Uppal",
    "Travelling from Uppal for an evening event? Set your rental window around the return drive as well as the start of the event.",
    "Plan the handover in Nagaram and agree where to collect other passengers. If the event runs past midnight, select the following date in the return field and check the displayed duration before paying.",
    "Can I return after midnight?",
    "The Nagaram location is open 24 hours. Select the exact date and time you need so the calendar checks the right interval.",
  ),
  area(
    "tarnaka",
    "Tarnaka",
    "Starting in Tarnaka and travelling with family? Compare seating first, then choose a kilometre allowance for the whole drive.",
    "Make a passenger list for both directions. The return group may be larger if you are collecting someone on the way. Check how much luggage will fit with all those seats occupied before confirming a car.",
    "How can I narrow the fleet to a family car?",
    "Choose your dates and filter by seats. You can combine this with an automatic or manual transmission preference.",
  ),
  area(
    "moula-ali",
    "Moula Ali",
    "Heading out from Moula Ali early in the morning? Choose a pickup time in Nagaram that leaves room to collect the rest of your group.",
    "Save the map pin and plan how the driver will reach it. If two cars suit your route, compare their deposit details and the full quote for your specific hours before deciding.",
    "Does a 24-hour location mean a car is always available?",
    "No. Enter the pickup and return times to check vehicles for your particular trip.",
  ),
  post(
    "choosing-a-kilometre-plan",
    "Which kilometre plan fits your drive?",
    "Start with a round trip, then compare the allowance and the cost of going over it.",
    "Map the entire drive\nInclude Nagaram, each passenger stop, your destination and the return journey. A one-way estimate can leave out almost half of a simple round trip.\n\nCompare the allowance\nFor a short city itinerary, start with the 120 km option. For a longer route, compare 300 km with unlimited kilometres. Check the total for your rental period before deciding.\n\nAllow for changes\nIf your itinerary is flexible, ask about the extra-kilometre rate. Compare that cost with the next plan up, especially if you may add a detour.",
  ),
  post(
    "pickup-checklist",
    "A pickup checklist for your first self-drive trip",
    "A few minutes at handover can make the return much easier.",
    "Before you leave home\nSave the Nagaram pin, check the documents page and confirm what to bring. Keep your booking reference accessible on your phone.\n\nAt the car\nWalk around with the team. Note the fuel level, odometer and any existing marks. Ask how to open the fuel cap, adjust mirrors and use the lights before setting off.\n\nFor the return\nKeep the pickup pin and planned return time handy. If your plans change, request an extension from My trips and wait for confirmation of the new time.",
  ),
  post(
    "planning-a-weekend-rental",
    "Planning a rental across a weekend",
    "Why pickup time, return time and daily rates all matter when you compare two cars.",
    "Compare the same dates\nA price shown before you choose dates can be the lowest published daily rate. Set the same pickup and return times for each car to make the comparison useful.\n\nLook beyond the first day\nThe day a 24-hour period begins determines its rate. A trip spanning a weekend can include different daily rates. Review the rental line and extra hours in the quote.\n\nCheck the total\nCompare the plan, any optional cover, delivery and discount. Look for the deposit separately when deciding how much to set aside.",
  ),
]
