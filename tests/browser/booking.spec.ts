import { test, expect } from "@playwright/test"
test("booking preview carries dates and cannot collect sensitive information", async ({ page }) => {
  await page.goto("/cars/mahindra-thar?start=2099-02-01T10%3A00&end=2099-02-02T11%3A00")
  await expect(page.getByText("Availability calendar")).toBeVisible()
  await page.getByRole("link", { name: "Preview booking" }).click()
  await expect(page.getByLabel("Pickup", { exact: true })).toHaveValue("2099-02-01T10:00")
  await page.getByRole("button", { name: "300 km" }).click()
  await expect(page.getByRole("button", { name: "300 km" })).toHaveAttribute("aria-pressed", "true")
  await expect(page.locator("input[type=file],input[type=tel]")).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await page.goto("/admin/rentals")
  await expect(page.getByRole("heading", { name: "Admin sign in" })).toBeVisible()
  expect((await page.request.post("/api/webhooks/razorpay", { data: {} })).status()).toBe(400)
})
