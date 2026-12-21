import { primary } from "../config/site"
import type { Car } from "../lib/fleet"

// Illustrations and example specs only. Never publish these as real cars.
function sample(
  n: number,
  key: string,
  name: string,
  category: Car["category"],
  colour: string,
  fuel: Car["fuel"],
  transmission: Car["transmission"],
  seats = 5,
): Car {
  return {
    branch: primary.id,
    id: "00000000-0000-4000-8000-00000000000" + n,
    slug: name.toLowerCase().replaceAll(" ", "-"),
    name,
    category,
    colour,
    fuel,
    transmission,
    seats,
    featured: n <= 3,
    published: false,
    sample: true,
    weekday: null,
    weekend: null,
    weekendDays: [],
    deposit: null,
    images: ["front", "side"].map((v) => "/fleet/" + key + "-" + v + ".webp"),
  }
}
export const samples = [
  sample(1, "swift", "Maruti Suzuki Swift", "Hatchback", "Red", "Petrol", "Manual"),
  sample(2, "creta", "Hyundai Creta", "SUV", "White", "Diesel", "Automatic"),
  sample(3, "baleno", "Maruti Suzuki Baleno", "Hatchback", "Blue", "Petrol", "Automatic"),
  sample(4, "dzire", "Maruti Suzuki Dzire", "Sedan", "Silver", "CNG", "Manual"),
  sample(5, "thar", "Mahindra Thar", "SUV", "Black", "Diesel", "Manual", 4),
  sample(6, "ertiga", "Maruti Suzuki Ertiga", "MUV", "White", "Petrol", "Manual", 7),
  sample(7, "punch", "Tata Punch", "SUV", "Orange", "Petrol", "Manual"),
  sample(8, "seltos", "Kia Seltos", "SUV", "Grey", "Diesel", "Automatic"),
  sample(9, "city", "Honda City", "Sedan", "White", "Hybrid", "Automatic"),
]
