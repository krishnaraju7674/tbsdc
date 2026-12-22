import { test, expect } from "@playwright/test"

test("fuel and transmission filter immediately and persist in shareable URLs", async ({ page }) => {
  await page.goto("/cars")
  const cards = page.locator("article")
  for (const [label, value, key] of [
    ["All fuels", "Petrol", "fuel"],
    ["Transmission", "Manual", "transmission"],
  ]) {
    await page.getByLabel(label).selectOption(value)
    await expect(cards).toHaveCount(5)
    await expect(cards.filter({ hasText: value })).toHaveCount(5)
    expect(new URL(page.url()).searchParams.get(key)).toBe(value)
  }
  await page.reload()
  await expect(cards).toHaveCount(5)
  await page.getByLabel("All types").selectOption("SUV")
  await expect(cards).toHaveCount(1)
  await page.getByLabel("Transmission").selectOption("Automatic")
  await expect(cards).toHaveCount(0)
  await page.getByLabel("Transmission").selectOption("Manual")
  await expect(cards).toHaveCount(1)
  await page.getByLabel("All fuels").selectOption("Diesel")
  await expect(cards).toHaveCount(0)
  await page.getByLabel("All fuels").selectOption("Petrol")
  await expect(cards).toHaveCount(1)
})
test("public social tags and direct image access", async ({ page, request }) => {
  const base = "https://tb-self-drives.vercel.app"
  for (const path of ["/", "/cars", "/cars/mahindra-thar"]) {
    await page.goto(path)
    const url = await page.locator('meta[property="og:url"]').getAttribute("content")
    expect(new URL(url!).href).toBe(base + path)
    for (const tag of ['meta[property="og:image"]', 'meta[name="twitter:image"]']) {
      await expect(page.locator(tag)).toHaveAttribute("content", base + "/hyderabad.webp")
    }
  }
  const image = await request.get(base + "/hyderabad.webp", { maxRedirects: 0 })
  expect(image.status()).toBe(200)
  expect(image.headers()["content-type"]).toContain("image/")
})
