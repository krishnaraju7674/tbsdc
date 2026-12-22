import { test, expect } from "@playwright/test"

test("only the car booking panel uses the vehicle contact", async ({ page }) => {
  for (const [slug, number] of [
    ["maruti-suzuki-baleno-2", "919493801198"],
    ["toyota-glanza", "916303485913"],
    ["mahindra-thar", "919392674485"],
    ["maruti-suzuki-baleno", "919392674485"],
    ["maruti-suzuki-swift", "919989631159"],
  ]) {
    await page.goto("/cars/" + slug + "?start=2099-02-01T10%3A00&end=2099-02-02T11%3A00")
    const main = page.locator("main")
    await expect(
      main.getByText("Model year " + (slug.endsWith("swift") ? "2023" : "2026")),
    ).toBeVisible()
    await expect(main.getByRole("link", { name: "Call us" })).toHaveAttribute("href", "tel:+" + number)
    const wa = main.getByRole("link", { name: "WhatsApp" })
    const url = new URL((await wa.getAttribute("href"))!)
    expect(url.origin + url.pathname).toBe("https://wa.me/" + number)
    expect(url.searchParams.get("text")).toContain(await main.locator("h1").innerText())
    expect(url.searchParams.get("text")).toContain("2099")
    const shared = page.locator('a[href^="tel:"], a[href^="https://wa.me/"]')
    const links = await shared.evaluateAll((nodes) =>
      nodes.filter((a) => !a.closest("main")).map((a) => a.getAttribute("href")),
    )
    expect(links).toContain("tel:+919392674485")
    expect(links.some((link) => link?.startsWith("https://wa.me/919392674485?"))).toBe(true)
    for (const link of links) expect(link).toContain("919392674485")
  }
})
test("contact-only booking keeps trip dates and redirects old checkout links", async ({ page }) => {
  await page.goto("/cars/mahindra-thar?start=2099-02-01T10%3A00&end=2099-02-02T11%3A00")
  const main = page.locator("main")
  await expect(main.getByText("Book by WhatsApp or phone")).toBeVisible()
  await expect(main.getByText("WhatsApp", { exact: true })).toBeVisible()
  await expect(main.getByText("Call us", { exact: true })).toBeVisible()
  await expect(main.getByText(/2099.*IST/).first()).toBeVisible()
  await expect(
    page.locator('a[href^="/book"],a[href^="/account"],input[type=file],input[type=tel]'),
  ).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await page.goto("/book?car=mahindra-thar")
  await expect(page).toHaveURL(/\/cars$/)
  await page.goto("/book/" + crypto.randomUUID())
  await expect(page).toHaveURL(/\/cars$/)
  expect((await page.request.post("/api/webhooks/razorpay", { data: {} })).status()).toBe(400)
})
