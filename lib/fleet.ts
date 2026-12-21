import { z } from "zod"
import {site, pickup} from "@/config/site"

export const categories=["Hatchback","SUV","Sedan","MUV"] as const
export const fuels=["Petrol","Diesel","CNG","Electric","Hybrid"] as const
export const gears=["Manual","Automatic"] as const
export const days=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"] as const
export const slug=z.string().max(80).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/,"Use lowercase letters, numbers and single hyphens.")
export const objectKey=z.string().regex(/^[a-f0-9-]{36}\.webp$/)
const money=z.string().trim().regex(/^(?:0|[1-9]\d{0,6})(?:\.\d{1,2})?$/,"Use rupees with up to two decimals.").transform(s=>Math.round(Number(s)*100))
const optionalRate=z.union([z.literal("").transform(()=>null),money.pipe(z.number().positive())])
export const carForm=z.object({
  name:z.string().trim().min(2).max(70),slug,category:z.enum(categories),
  fuel:z.enum(fuels),transmission:z.enum(gears),seats:z.coerce.number().int().min(2).max(20),
  colour:z.string().trim().min(2).max(30),
  weekday:optionalRate,weekend:optionalRate,deposit:z.union([z.literal("").transform(()=>null),money]),
  weekendDays:z.array(z.coerce.number().int().min(0).max(6)).max(6).transform(v=>Array.from(new Set(v))),
  featured:z.boolean(),published:z.boolean(),
}).refine(v=>(v.weekend===null && v.weekendDays.length===0)||(v.weekday!==null && v.weekend!==null && v.weekendDays.length>0),"Set both rates and select weekend days, or leave the weekend fields empty.")
export type Car=z.output<typeof carForm>&{id:string;images:string[];sample:boolean}
export const rupees=(paise:number)=>new Intl.NumberFormat("en-IN",{currency:site.currency,style:"currency",minimumFractionDigits:0,maximumFractionDigits:2}).format(paise/100)
export function dayRate(car:Pick<Car,"weekday"|"weekend"|"weekendDays">,date?:string){
  if(car.weekday===null) return null
  if(car.weekend===null) return car.weekday
  if(!date) return Math.min(car.weekday,car.weekend)
  // Trip strings are local wall-clock times in the rental city, independent of browser timezone.
  const d=date.slice(0,10)
  if(!z.iso.date().safeParse(d).success)throw new Error("Invalid date")
  return car.weekendDays.includes(new Date(d+"T00:00Z").getUTCDay())?car.weekend:car.weekday
}
export type Trip={start?:string;end?:string;area?:string}
export type Params=Record<string,string|string[]|undefined>
const time=z.string().regex(/^\d{4}-\d\d-\d\dT\d\d:\d\d$/).pipe(z.iso.datetime({local:true,precision:-1}))
const tripFields={area:z.literal(pickup).optional(),start:time.optional(),end:time.optional()}
export function localNow(date=new Date()){
  const parts=new Intl.DateTimeFormat("sv-SE",{timeZone:site.timezone,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(date)
  return parts.replace(" ","T")
}
export function validTrip(v:Trip){
  return (!v.start && !v.end) || Boolean(v.start && v.end && v.start>=localNow() && v.start<v.end)
}
export const tripSchema=z.object(tripFields).refine(validTrip,"Select a future pickup and a later return.")
export const fleetQuery=z.object({
  ...tripFields,
  q:z.string().trim().max(70).optional(),category:z.enum(categories).optional(),fuel:z.enum(fuels).optional(),
  transmission:z.enum(gears).optional(),seats:z.string().regex(/^([2-9]|1\d|20)$/).optional(),
  max:z.string().regex(/^[1-9]\d{0,6}$/).optional(),sort:z.enum(["featured","low","high","name"]).optional()
}).refine(validTrip,"Select a future pickup and a later return.")
export type Filters=z.infer<typeof fleetQuery>
export const readFilters=(raw:Params)=>fleetQuery.safeParse(Object.fromEntries(Object.entries(raw).filter(([,v])=>v!=="")))
export function matchingCars(cars:Car[],f:Filters){
  const filtered=cars.filter(c=>{
    const price=dayRate(c,f.start)
    return (!f.q || c.name.toLowerCase().includes(f.q.toLowerCase()))&&(!f.category||c.category===f.category)&&
      (!f.fuel||c.fuel===f.fuel)&&(!f.transmission||c.transmission===f.transmission)&&(!f.seats||c.seats===Number(f.seats))&&
      (!f.max|| (price!==null && price<=Number(f.max)*100))
  })
  return filtered.sort((a,b)=>{
    if(f.sort==="name")return a.name.localeCompare(b.name)
    if(!f.sort||f.sort==="featured")return Number(b.featured)-Number(a.featured)
    const left=dayRate(a,f.start),right=dayRate(b,f.start)
    if(left===null||right===null) return Number(left===null)-Number(right===null)
    return (f.sort==="high"?-1:1)*(left-right)
  })
}
export function tripLink(path:string,trip:Trip){
  if(!trip.start || !trip.end)return path
  return path+"?"+new URLSearchParams({start:trip.start,end:trip.end,area:pickup})
}
export function dateLabel(v:string){
  return new Intl.DateTimeFormat("en-IN",{timeZone:"UTC",day:"numeric",month:"short",year:"numeric",hour:"numeric",minute:"2-digit",hour12:true}).format(new Date(v+"Z"))
}
export function enquiry(car:string|undefined,trip:Trip){
  return "Hi "+site.brand+"! I'd like to enquire about "+(car||"a self-drive car")+" from "+pickup+
    (trip.start && trip.end?" from "+dateLabel(trip.start)+" to "+dateLabel(trip.end)+" IST":"")+". Please confirm availability and the rental price."
}
