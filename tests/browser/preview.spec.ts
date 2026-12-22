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
  await expect(page.locator("main").getByText("+91 93926 74485")).toHaveAttribute(
    "href",
    "tel:+919392674485",
  )
  for (const link of await page.getByRole("link", { name: "Call us" }).all())
    await expect(link).toHaveAttribute("href", "tel:+919392674485")
})
test("home, photo gallery, date selection and car enquiry", async ({ page }) => {
  const errors: string[] = []
  page.on("pageerror", (e) => errors.push(e.message))
  await page.goto("/")
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Hyderabad")
  await expect(page.locator("article")).toHaveCount(5)
  await page.getByRole("button", { name: "Next photo of Mahindra Thar" }).click()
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
  await expect(page).toHaveURL(/cars\/mahindra-thar\?.*start=.*end=/)
  await expect(page.getByText(/IST$/).first()).toBeVisible()
  const wa = page.getByRole("main").getByRole("link", { name: "WhatsApp" })
  await expect(wa).toHaveAttribute("href", /^https:\/\/wa\.me\/919392674485\?text=/)
  expect(new URL((await wa.getAttribute("href"))!).searchParams.get("text")).toMatch(
    /Mahindra Thar.*IST/,
  )
  expect(errors).toEqual([])
})
test("changing car type immediately shows only that type", async ({ page }) => {
  await page.goto("/cars")
  const cards = page.locator("article")
  for (const [type, count] of [
    ["Sedan", 0],
    ["SUV", 1],
    ["MUV", 0],
    ["Hatchback", 4],
  ] as const) {
    await page.getByLabel("All types").selectOption(type)
    await expect(cards).toHaveCount(count)
    await expect(cards.filter({ has: page.getByText(type, { exact: true }) })).toHaveCount(count)
    await expect(
      page.getByRole("heading", { name: count === 1 ? "1 car" : count + " cars", exact: true }),
    ).toBeVisible()
  }
  await page.getByLabel("All types").selectOption("")
  await expect(cards).toHaveCount(5)
  await page.getByLabel("All types").selectOption("SUV")
  await page.getByRole("link", { name: "View car", exact: true }).first().click()
  await expect(page).toHaveURL(/cars\/mahindra-thar/)
  await page.goBack()
  await expect(page.getByLabel("All types")).toHaveValue("SUV")
  await expect(page.locator("article h3")).toHaveText(["Mahindra Thar"])
})
test("live filters combine, survive refresh and reset without losing trip dates", async ({ page }) => {
  await page.goto("/cars?start=2099-04-10T10%3A00&end=2099-04-12T10%3A00")
  await page.getByLabel("All types").selectOption("SUV")
  await expect(page.locator("article")).toContainText("₹3,500")
  await page.getByLabel("Maximum price per 24 hours").fill("2200")
  await expect(page.getByText(/No cars match/)).toBeVisible()
  await page.getByLabel("Maximum price per 24 hours").fill("")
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
    "Maruti Suzuki Baleno 2",
    "Maruti Suzuki Swift",
  ])
  await page.getByLabel("Maximum price per 24 hours").fill("1000")
  await expect(page.getByText(/Only cars with a published rate/)).toBeVisible()
  await page.getByRole("link", { name: "Reset filters" }).click()
  await expect(page.locator("article")).toHaveCount(5)
  await page.goto("/cars?start=invalid")
  await expect(page.getByRole("alert").filter({ hasText: "Check your dates" })).toBeVisible()
})
test("public routes fit the viewport and admin is protected", async ({ page }) => {
  const titles = new Set<string>()
  for (const path of [
    "/",
    "/cars",
    "/cars/toyota-glanza",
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
test("12 and 24 hour prices match across the fleet and pricing table", async ({ page }) => {
  for (const path of ["/cars", "/pricing"]) {
    await page.goto(path)
    const rows = page.locator(path === "/cars" ? "article" : "tbody tr")
    await expect(rows).toHaveCount(5)
    for (const model of ["Thar", "Baleno", "Baleno 2", "Swift", "Glanza"]) {
      const row = rows.filter({ hasText: model === "Baleno" ? /Baleno(?! 2)/ : model })
      await expect(row).toContainText(model === "Thar" ? "₹2,500" : "₹1,300")
      await expect(row).toContainText(model === "Thar" ? "₹3,500" : "₹2,200")
    }
  }
})
