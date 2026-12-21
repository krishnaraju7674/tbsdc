import { test, expect } from "@playwright/test"

test.beforeEach(async ({ page }) => {
  await page.route("https://maps.google.com/**", (route) => route.abort())
})
test("directions and embedded maps use the supplied pickup pin", async ({ page }) => {
  const url = "https://maps.app.goo.gl/BoCK3QciaytNa83g8"
  for (const path of ["/", "/about", "/contact"]) {
    await page.goto(path)
    const link = page.getByRole("link", { name: "Get directions" })
    await expect(link).toHaveAttribute("href", url)
    await link.scrollIntoViewIfNeeded()
    const frame = page.locator("iframe[title*='pickup location']")
    await expect(frame).toHaveAttribute("src", /output=embed/)
    const src = new URL((await frame.getAttribute("src"))!)
    expect(src.searchParams.get("q")).toBe("17.4895687,78.6101532")
  }
  await page.getByRole("button", { name: "Call us" }).first().click()
  await expect(page.getByRole("link", { name: "Open in Google Maps" })).toHaveAttribute("href", url)
})
test("home, photo gallery, date selection and car enquiry", async ({ page }) => {
  const errors: string[] = []
  page.on("pageerror", (e) => errors.push(e.message))
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Hyderabad")
  await expect(page.locator("article")).toHaveCount(3)
  await page.getByRole("button", { name: "Next photo of Maruti Suzuki Swift" }).click()
  await expect(page.locator("article").first().getByRole("img")).toHaveAttribute("alt", /2$/)
  await page.getByRole("button", { name: /Pickup date/ }).click()
  const available = page.locator("button.rdp-day_button:enabled")
  await available.first().waitFor()
  await page.locator(".rdp-button_next").click()
  await available.nth(3).click()
  await page.getByRole("button", { name: "Set pickup" }).click()
  await expect(page.getByRole("button", { name: "Set return" })).toBeVisible()
  await available.nth(2).click()
  await page.getByRole("button", { name: "Set return" }).click()
  await page.getByRole("button", { name: "Search cars" }).click()
  await expect(page).toHaveURL(/cars\?.*start=.*end=/)
  await page.getByRole("link", { name: "View car", exact: true }).first().click()
  await expect(page).toHaveURL(/cars\/maruti-suzuki-swift\?.*start=.*end=/)
  await expect(page.getByText(/IST$/).first()).toBeVisible()
  await page.getByRole("main").getByRole("button", { name: "WhatsApp" }).click()
  await expect(page.getByRole("dialog")).toContainText("published")
  await page.getByRole("button", { name: "Close", exact: true }).click()
  expect(errors).toEqual([])
})
test("changing car type immediately shows only that type", async ({ page }) => {
  await page.goto("/cars")
  const cards = page.locator("article")
  for (const [type, count] of [
    ["Sedan", 2],
    ["SUV", 4],
    ["MUV", 1],
    ["Hatchback", 2],
  ] as const) {
    await page.getByLabel("All types").selectOption(type)
    await expect(cards).toHaveCount(count)
    await expect(cards.filter({ has: page.getByText(type, { exact: true }) })).toHaveCount(count)
    await expect(
      page.getByRole("heading", { name: count === 1 ? "1 car" : count + " cars", exact: true }),
    ).toBeVisible()
  }
  await page.getByLabel("All types").selectOption("")
  await expect(cards).toHaveCount(9)
  await page.getByLabel("All types").selectOption("Sedan")
  await page.getByRole("link", { name: "View car", exact: true }).first().click()
  await expect(page).toHaveURL(/cars\/maruti-suzuki-dzire/)
  await page.goBack()
  await expect(page.getByLabel("All types")).toHaveValue("Sedan")
  await expect(page.locator("article h3")).toHaveText(["Maruti Suzuki Dzire", "Honda City"])
})
test("live filters combine, survive refresh and reset without losing trip dates", async ({ page }) => {
  await page.goto("/cars?start=2099-04-10T10%3A00&end=2099-04-12T10%3A00")
  await page.getByLabel("All types").selectOption("SUV")
  await page.getByLabel("Transmission").selectOption("Manual")
  await expect(page.locator("article")).toHaveCount(2)
  await page.getByLabel("All seats").selectOption("5")
  await expect(page.locator("article h3")).toHaveText(["Tata Punch"])
  await page.getByLabel("All fuels").selectOption("Diesel")
  await expect(page.getByText(/No cars match/)).toBeVisible()
  await page.getByLabel("All seats").selectOption("")
  await expect(page.locator("article h3")).toHaveText(["Mahindra Thar"])
  await page.reload()
  await expect(page.locator("article h3")).toHaveText(["Mahindra Thar"])
  await page.getByRole("link", { name: "Reset filters" }).click()
  await expect(page.getByLabel("All types")).toHaveValue("")
  await expect(page.getByLabel("All fuels")).toHaveValue("")
  await expect(page).toHaveURL(/start=2099-04-10.*end=2099-04-12/)
  await page.getByLabel("Search by car name").fill("maruti")
  await page.getByLabel("Sort order").selectOption("name")
  await expect(page.locator("article h3")).toHaveText([
    "Maruti Suzuki Baleno",
    "Maruti Suzuki Dzire",
    "Maruti Suzuki Ertiga",
    "Maruti Suzuki Swift",
  ])
  await page.getByLabel("Maximum price per 24 hours").fill("1000")
  await expect(page.getByText(/Only cars with a published rate/)).toBeVisible()
  await page.getByRole("link", { name: "Reset filters" }).click()
  await expect(page.locator("article")).toHaveCount(9)
  await page.goto("/cars?start=invalid")
  await expect(page.getByRole("alert").filter({ hasText: "Check your dates" })).toBeVisible()
})
test("public routes fit the viewport and admin is protected", async ({ page }) => {
  const titles = new Set<string>()
  for (const path of [
    "/",
    "/cars",
    "/cars/hyundai-creta",
    "/pricing",
    "/offers",
    "/about",
    "/contact",
    "/policies/cancellation-and-refund",
    "/policies/terms",
    "/policies/privacy",
    "/policies/documents-required",
    "/admin?edit=new",
  ]) {
    const r = await page.goto(path)
    expect(r?.status(), path).toBe(200)
    await page.locator("h1").waitFor()
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      path,
    ).toBe(true)
    const title = await page.title()
    expect(titles.has(title), title).toBe(false)
    titles.add(title)
  }
  await expect(page.getByRole("button", { name: "Sign in" })).toBeDisabled()
  await expect(page.getByText("Save car")).toHaveCount(0)
  expect((await page.goto("/cars/no-such-car"))?.status()).toBe(404)
})
