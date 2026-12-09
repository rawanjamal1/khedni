import { expect, test } from "@playwright/test";
import process from "node:process";
import { initialDemo } from "../../../src/services/demo.js";

const widths = [320, 360, 375, 390, 393, 414, 430, 440, 768, 820, 1024, 1280, 1440, 1920];
const screens = [
  ["/", /Different journeys/], ["/choose-role", /Your journey/], ["/passenger", /Welcome/],
  ["/passenger/rides/corridor-1", /Danniyeh/], ["/passenger/rides/corridor-1/seats", /Choose your cabin/],
  ["/passenger/bookings/checkout/checkout", /Contactless checkout/],
  ["/passenger/bookings/ticket/ticket", /Digital boarding pass/], ["/passenger/bookings", /My bookings/],
  ["/passenger/bookings/ticket/tracking", /Live corridor tracking/], ["/passenger/wallet", /Mobility wallet/],
  ["/driver", /Captain Rami/], ["/driver/rides/new", /Create & publish ride/],
  ["/driver/requests", /Cabin booking requests/], ["/driver/earnings", /Captain earnings/],
  ["/passenger/settings", /Personal mobility studio/], ["/contact", /Corridor support/], ["/about", /One road/],
];

test.beforeEach(async ({ page }) => {
  await page.route(/https:\/\/fonts\.(?:googleapis|gstatic)\.com\//, (route) => route.abort());
  await page.route(/https:\/\/(?:[^/]+\.)?tile\.openstreetmap\.org\//, (route) => route.abort());
  const seed = initialDemo();
  seed.bookings.push(
    { id: "checkout", rideId: "corridor-2", selection: { R3: "F" }, passenger: "Maya Khoury", fare: 400, status: "awaiting_payment", expiresAt: Date.now() + 600_000 },
    { id: "ticket", rideId: "corridor-3", selection: { F1: "F" }, passenger: "Maya Khoury", fare: 500, status: "confirmed", payment: "cash_due", ticket: "KH-TICKET" },
  );
  await page.addInitScript((data) => {
    if (!localStorage.getItem("khedni-demo-v2")) localStorage.setItem("khedni-demo-v2", JSON.stringify(data));
  }, seed);
});

for (const [route, title] of screens) {
  test(`responsive Stitch screen ${route}`, async ({ page }) => {
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(route);
    await expect(page.getByRole("heading", { name: title, level: 1 })).toBeVisible();
    for (const width of widths) {
      await page.setViewportSize({ width, height: width < 768 ? 700 : 900 });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `${route} at ${width}px`).toBeLessThanOrEqual(1);
    }
    expect(errors).toEqual([]);
  });
}

test("booking confirmation dialog fits mobile and tablet landscape", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/passenger/rides/corridor-1/seats");
  await page.getByRole("button", { name: "Entire car", exact: true }).click();
  await page.getByRole("button", { name: /Review booking/ }).click();
  const dialog = page.getByRole("dialog", { name: "Review your booking" });
  await expect(dialog.getByRole("button", { name: "Request booking" })).toBeVisible();
  for (const [width, height] of [[320, 640], [440, 800], [820, 600], [1180, 820]]) {
    await page.setViewportSize({ width, height });
    const bounds = await dialog.boundingBox();
    expect(bounds.width).toBeLessThanOrEqual(width);
    expect(bounds.height).toBeLessThanOrEqual(height);
  }
});

test("capture desktop, mobile, and tablet references", async ({ page }, info) => {
  test.skip(info.project.name !== "chrome", "One representative screenshot per layout.");
  test.setTimeout(90_000);
  if (process.env.KHEDNI_REVIEW_ALL === "1") {
    await page.setViewportSize({ width: 1440, height: 960 });
    for (const [route, title] of screens) {
      await page.goto(route);
      await expect(page.getByRole("heading", { name: title, level: 1 })).toBeVisible();
      const filename = route === "/" ? "landing" : route.slice(1).replaceAll("/", "-");
      await page.screenshot({ path: info.outputPath(`surface-${filename}.png`), animations: "disabled" });
    }
    await page.goto("/passenger/rides/corridor-1/seats");
    await page.getByRole("button", { name: "Entire car", exact: true }).click();
    await page.getByRole("button", { name: /Review booking/ }).click();
    await expect(page.getByRole("dialog", { name: "Review your booking" })).toBeVisible();
    await page.screenshot({ path: info.outputPath("surface-booking-review.png"), animations: "disabled" });
    await page.goto("/rides");
    await expect(page.getByRole("heading", { name: "Explore corridor rides" })).toBeVisible();
    await page.screenshot({ path: info.outputPath("public-rides.png"), animations: "disabled" });
  }
  for (const [name, width, height, route] of [
    ["landing-desktop", 1440, 900, "/"],
    ["passenger-mobile", 393, 852, "/passenger"],
    ["captain-tablet", 820, 1180, "/driver"],
    ["checkout-mobile", 390, 844, "/passenger/bookings/checkout/checkout"],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto(route);
    await expect(page.locator("main h1")).toBeVisible();
    await page.screenshot({ path: info.outputPath(`${name}.png`), animations: "disabled", fullPage: true });
  }
  if (process.env.KHEDNI_REVIEW_ALL === "1") {
    await page.evaluate(() => localStorage.setItem("khedni-theme", "Light"));
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto("/passenger/wallet");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await expect(page.getByRole("heading", { name: "Mobility wallet" })).toBeVisible();
    await page.screenshot({ path: info.outputPath("wallet-tablet-light.png"), animations: "disabled", fullPage: true });
  }
});
