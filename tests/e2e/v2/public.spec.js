import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route(/https:\/\/fonts\.(?:googleapis|gstatic)\.com\//, (route) => route.abort());
  await page.route(/https:\/\/(?:[^/]+\.)?tile\.openstreetmap\.org\//, (route) => route.abort());
});

test("landing direction and role entry preserve passenger and captain navigation", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Different journeys/ })).toBeVisible();
  await page.getByRole("button", { name: "Swap route direction" }).click();
  await expect(page.getByRole("link", { name: "Browse rides" })).toHaveAttribute("href", /direction=reverse/);
  await page.getByRole("link", { name: /Become a driver/ }).click();
  await expect(page.getByRole("button", { name: "Captain", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await page.getByLabel("Display name").fill("Demo Captain");
  await page.getByRole("button", { name: /Choose Captain/ }).click();
  await expect(page).toHaveURL(/\/driver$/);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("khedni-demo-identity")).name)).toBe("Demo Captain");
});

test("About offers four interactive stops and both perspectives", async ({ page }) => {
  await page.goto("/about");
  await page.getByRole("button", { name: "The experience" }).click();
  await expect(page.getByText(/Choose your cabin seat/)).toBeVisible();
  await page.getByRole("button", { name: "Captain" }).click();
  await expect(page.getByText(/Review each request/)).toBeVisible();
  await page.getByRole("button", { name: "The future" }).click();
  await expect(page.getByRole("heading", { name: /better-connected/ })).toBeVisible();
});
