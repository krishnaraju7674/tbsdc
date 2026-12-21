import { test, expect } from "@playwright/test"
test("owner preview stays disabled and the inbox is private", async ({ page }) => {
  await page.goto("/attach-car")
  await expect(page.getByRole("heading", { name: "Attach your car" })).toBeVisible()
  await expect(page.getByRole("button", { name: "Submit enquiry" })).toBeDisabled()
  await expect(page.getByLabel("Pickup city")).toHaveValue("hyderabad")
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.goto("/admin/owners")
  await expect(page).toHaveURL(/\/admin$/)
})
test("configured pickup city links to the correct fleet and map", async ({ page }) => {
  await page.goto("/cities/hyderabad")
  await expect(page.locator("h1")).toContainText("Hyderabad")
  await expect(page.locator("main a[href^='https://maps.app.goo.gl']")).toHaveAttribute(
    "href",
    "https://maps.app.goo.gl/BoCK3QciaytNa83g8",
  )
  await expect(page.locator("article")).toHaveCount(4)
  await page.getByRole("button", { name: "Search cars" }).click()
  await expect(page).toHaveURL(/area=Nagaram/)
  expect((await page.request.get("/cities/unconfigured")).status()).toBe(404)
})
