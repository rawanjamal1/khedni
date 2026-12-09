import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route(/https:\/\/fonts\.(?:googleapis|gstatic)\.com\//, (route) => route.abort());
  await page.route(/https:\/\/(?:[^/]+\.)?tile\.openstreetmap\.org\//, (route) => route.abort());
});

async function requestSeat(page, rideId, seat = "F1", gender = "Female") {
  await page.goto(`/passenger/rides/${rideId}/seats`);
  await page.getByRole("button", { name: `Seat ${seat}, available` }).click();
  await page.getByRole("group", { name: `Gender for ${seat}` }).getByRole("button", { name: gender, exact: true }).click();
  await page.getByRole("button", { name: /Review booking/ }).click();
  await page.getByRole("dialog", { name: "Review your booking" }).getByRole("button", { name: "Request booking" }).click();
  await expect(page.getByRole("heading", { name: "Booking status" })).toBeVisible();
  await expect(page.getByText("Pending Captain Approval").first()).toBeVisible();
  return page.url();
}

test("publish → request → acceptance → declined tap → payment → ticket and manifest", async ({ page }) => {
  await page.goto("/driver/rides/new");
  const date = await page.evaluate(() => {
    const value = new Date(Date.now() + 86400_000);
    const pad = (number) => String(number).padStart(2, "0");
    return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}T12:00`;
  });
  await page.getByLabel("Departure").fill(date);
  await page.getByLabel("Vehicle").fill("Demo Corolla");
  await page.getByLabel("Fare per seat (USD)").fill("6.25");
  await page.getByRole("button", { name: "Publish ride", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Ride published" })).toBeVisible();
  await page.goto("/passenger");
  await page.getByLabel("Search rides").fill("Demo Corolla");
  await page.getByRole("link", { name: /View ride/ }).click();
  await expect(page.getByText(/Demo Corolla/)).toBeVisible();
  await page.getByRole("link", { name: /Choose seats/ }).click();
  const rideId = new URL(page.url()).pathname.split("/")[3];
  const booking = await requestSeat(page, rideId);
  await page.goto(`${booking}/checkout`);
  await expect(page.getByText(/Checkout is available after captain approval/)).toBeVisible();
  await page.goto("/driver/requests");
  await page.getByRole("button", { name: "Accept", exact: true }).click();
  await expect(page.getByText(/Request accepted/)).toBeVisible();
  await page.goto(booking);
  await page.getByRole("link", { name: /Choose payment/ }).click();
  await page.getByLabel("Simulate a declined tap").check();
  await page.getByRole("button", { name: "Tap to pay" }).click();
  await expect(page.getByRole("alert")).toContainText("Simulated payment declined");
  await page.getByRole("button", { name: "Tap to pay" }).click();
  await expect(page.getByRole("heading", { name: "Digital boarding pass" })).toBeVisible();
  await expect(page.getByText("Simulated paid", { exact: true })).toBeVisible();
  await page.goto("/passenger/wallet");
  await expect(page.getByText("$36.25", { exact: true })).toBeVisible();
  await expect(page.getByText("Simulated fare")).toBeVisible();
  await page.goto("/driver/earnings");
  await expect(page.getByText("Maya Khoury", { exact: false })).toBeVisible();
  await page.goto("/driver");
  await page.getByLabel("Manifest departure").selectOption(rideId);
  await expect(page.getByText("Maya Khoury · F1 · Simulated paid")).toBeVisible();
});

test("rejection releases seats, a cash ticket says cash due, and cancellation invalidates the ticket", async ({ page }) => {
  const rejected = await requestSeat(page, "corridor-1");
  await page.goto("/driver/requests");
  await page.getByRole("button", { name: "Reject", exact: true }).click();
  await expect(page.getByText(/Held seats released/)).toBeVisible();
  await page.goto(rejected);
  await expect(page.getByText("Rejected", { exact: true }).first()).toBeVisible();
  const booking = await requestSeat(page, "corridor-1");
  await page.goto("/driver/requests");
  await page.getByRole("button", { name: "Accept", exact: true }).click();
  await expect(page.getByText(/Request accepted/)).toBeVisible();
  await page.goto(`${booking}/checkout`);
  await page.getByRole("button", { name: /Pay cash on ride instead/ }).click();
  await page.getByRole("button", { name: "Confirm cash due on ride" }).click();
  await expect(page.getByText("Cash due on ride", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Track ride" }).click();
  await page.getByRole("button", { name: "In transit" }).click();
  await expect(page.getByRole("progressbar")).toHaveAttribute("value", "3");
  await page.goto(booking);
  await page.getByRole("button", { name: "Cancel booking" }).click();
  await page.getByRole("button", { name: "Confirm cancellation" }).click();
  await expect(page.getByText(/inventory released/)).toBeVisible();
  await page.goto(`${booking}/ticket`);
  await expect(page.getByRole("heading", { name: "Booking unavailable" })).toBeVisible();
});

test("competing tabs cannot claim the same seat", async ({ page, context }) => {
  const path = "/passenger/rides/corridor-1/seats";
  const alternate = await context.newPage();
  await alternate.route(/https:\/\/fonts\.(?:googleapis|gstatic)\.com\//, (route) => route.abort());
  await Promise.all([page.goto(path), alternate.goto(path)]);
  for (const tab of [page, alternate]) {
    await tab.getByRole("button", { name: "Seat F1, available" }).click();
    await tab.getByRole("button", { name: "Male", exact: true }).click();
    await tab.getByRole("button", { name: /Review booking/ }).click();
  }
  await Promise.all([page, alternate].map((tab) => tab.getByRole("button", { name: "Request booking" }).click()));
  const storedCount = () => page.evaluate(() => JSON.parse(localStorage.getItem("khedni-demo-v2")).bookings.length);
  await expect.poll(async () => [await page.getByRole("alert").count(), await alternate.getByRole("alert").count()].reduce((sum, count) => sum + count)).toBe(1);
  expect(await storedCount()).toBe(1);
  await alternate.close();
});

test("shared profile and support persist across reload", async ({ page }) => {
  await page.goto("/passenger/settings");
  await page.getByLabel("Display name").fill("Demo Lina");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Profile saved in this browser.")).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Display name")).toHaveValue("Demo Lina");
  await page.goto("/contact");
  await page.getByLabel("Your name").fill("Demo Lina");
  await page.getByLabel("Email address").fill("demo@example.test");
  await page.getByLabel("Subject").fill("Cabin question");
  await page.getByLabel("Your message").fill("Is an entire cabin available?");
  await page.getByRole("button", { name: "Submit support request" }).click();
  await expect(page.getByRole("status").filter({ hasText: "No message was sent" })).toBeVisible();
  await page.goto("/driver/support");
  await expect(page.getByText(/SUP-.*Cabin question/)).toBeVisible();
});

test("wallet flip, demo default card, and appearance studio preserve their intended controls", async ({ page }) => {
  await page.goto("/passenger/wallet");
  await page.getByRole("button", { name: "Byblos Horizon", exact: true }).click();
  await page.getByRole("button", { name: "Flip card" }).click();
  await expect(page.getByRole("button", { name: "Flip card" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".demo-card-back")).toHaveAttribute("aria-hidden", "false");
  await page.getByRole("button", { name: "Set as default" }).click();
  await expect(page.getByText("Byblos Horizon is your default demo card.")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Byblos Horizon", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.goto("/passenger/settings");
  await page.getByRole("button", { name: "Appearance", exact: true }).click();
  const modes = page.getByRole("group", { name: "Appearance mode" });
  await expect(modes.getByRole("button")).toHaveCount(3);
  await expect(page.getByLabel("Accent", { exact: true })).toHaveCount(0);
});
