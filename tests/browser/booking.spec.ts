import { test, expect } from "@playwright/test"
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
