import Image, { getImageProps } from "next/image"
import Link from "next/link"
import {
  Clock3,
  MapPin,
  ArrowRight,
  BadgePercent,
  CalendarDays,
  CarFront,
  MessageCircle,
} from "lucide-react"
import { pickup, site, faq, primary } from "@/config/site"
import { Areas, Reviews } from "@/components/guides"
import { RentalSchema, Questions } from "@/components/structured"
import { fleet } from "@/lib/inventory"
import { CardGrid } from "@/components/cards"
import { SearchBar } from "@/components/search"
import { FAQ, Location } from "@/components/info"
import { pageMeta } from "@/lib/meta"

export const metadata = pageMeta(
  "Self-drive cars in " + site.city,
  "Explore car rentals in " +
    pickup +
    ". Compare vehicles and contact our 24-hour location for your trip.",
  "/",
)
export const dynamic = "force-dynamic"
export default async function Home() {
  const cars = (await fleet()).filter((c) => c.branch === primary.id)
  const featured = cars.filter((c) => c.featured)
  const promo = site.offers[0]
  const mobileBanner = getImageProps({ alt: "", src: site.heroMobile, fill: true, sizes: "100vw" }).props
    .srcSet
  return (
    <>
      <link
        rel="preload"
        as="image"
        media="(max-width:767px)"
        type="image/avif"
        href={site.heroMobileAvif}
        fetchPriority="high"
      />
      {promo && (
        <Link className="block bg-tint text-primary py-2 text-center font-bold text-sm" href="/offers">
          {promo.title} →
        </Link>
      )}
      <section className="hero relative overflow-hidden">
        <picture>
          <source type="image/avif" media="(max-width:767px)" srcSet={site.heroMobileAvif} />
          <source media="(max-width:767px)" srcSet={mobileBanner} sizes="100vw" />
          <Image
            src={site.hero}
            alt=""
            className="hero-image"
            fill
            fetchPriority="high"
            loading="eager"
            quality={85}
            sizes="100vw"
          />
        </picture>
        <div className="hero-wash absolute inset-0" />
        <div className="wrap relative h-full flex flex-col justify-start md:justify-center pt-6 md:pt-0 md:pb-11">
          <h1 className="hero-title">
            Self-drive cars
            <br />
            in <em>{site.city}</em>
          </h1>
          <div className="flex flex-wrap items-center gap-2 lg:gap-4 text-xs sm:text-sm md:text-xs lg:text-[15px] xl:text-[17px] font-medium mt-4 md:mt-6">
            <span className="flex gap-1.5 items-center">
              <MapPin className="text-primary size-4 md:size-5" />
              {pickup}
            </span>
            <span className="bg-foreground/25 w-px h-4" />
            <span className="flex gap-1.5 items-center">
              <Clock3 className="text-primary size-4 md:size-5" />
              {site.hours}
            </span>
          </div>
        </div>
      </section>
      <div className="wrap relative -mt-6 md:-mt-12">
        <SearchBar />
      </div>
      <section className="wrap pt-8 md:pt-11 pb-10">
        <div className="flex justify-between items-center gap-2 mb-5 md:mb-6">
          <h2>Featured cars</h2>
          <Link href="/cars" className="link sm:text-base">
            View all cars <ArrowRight size={19} />
          </Link>
        </div>
        <CardGrid cars={(featured.length ? featured : cars).slice(0, site.featuredCount)} />
      </section>
      <div className="wrap bg-tint rounded-2xl px-6 py-6 flex items-center flex-wrap gap-4 md:gap-6">
        <BadgePercent size={36} className="text-primary" />
        <div className="flex-1 min-w-48">
          <h2 className="text-2xl">{promo?.title || "Planning your next trip?"}</h2>
          <p className="mt-1 text-sm">
            {promo?.description || "Check for rental offers before you choose a car."}
          </p>
        </div>
        <Link href="/offers" className="link">
          View offers <ArrowRight size={18} />
        </Link>
      </div>
      <section className="wrap pt-14 defer-layout">
        <h2>How it works</h2>
        <div className="grid md:grid-cols-3 gap-6 pt-7">
          {(
            [
              [
                CalendarDays,
                "Pick your dates",
                "Choose a pickup and return time in Indian Standard Time.",
              ],
              [CarFront, "Compare cars", "Find the seats, fuel and transmission that suit your trip."],
              [
                MessageCircle,
                "Book your trip",
                "Check the total, verify your phone and driver details, then pay to confirm your booking.",
              ],
            ] as const
          ).map(([Icon, title, body]) => (
            <div key={title}>
              <Icon className="text-primary mb-3" />
              <h3>{title}</h3>
              <p className="text-sm mt-2">{body}</p>
            </div>
          ))}
        </div>
      </section>
      <RentalSchema />
      <Questions items={faq} />
      <Areas />
      <section className="wrap mt-12">
        <div className="bg-tint rounded-2xl p-6 md:p-9 flex items-center justify-between gap-5 flex-wrap">
          <div>
            <p className="kicker mb-2">For car owners</p>
            <h2>Have a car to share?</h2>
          </div>
          <Link className="link" href="/attach-car">
            Attach your car <ArrowRight size={18} />
          </Link>
        </div>
      </section>
      <Reviews />
      <FAQ />
      <Location />
    </>
  )
}
