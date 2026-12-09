import { devices, expect, test } from '@playwright/test';

const routes = [
  ['/', /Same Route/],
  ['/rides', /Find Your/],
  ['/about', /One route/],
  ['/contact', /Connect/],
  ['/choose-role', /Your journey starts/],
  ['/passenger', /Where to next/],
  ['/driver', 'Driver Dashboard'],
  ['/missing-page', 'Page Not Found'],
];

async function openBooking(page) {
  await page.getByRole('button', { name: /Schedule a Ride/ }).click();
}

async function expectAlert(page, activate, message) {
  const alert = page.waitForEvent('dialog').then(async (dialog) => {
    const actual = dialog.message();
    await dialog.accept();
    return actual;
  });
  const [actual] = await Promise.all([
    alert,
    typeof activate === 'function' ? activate() : activate.click(),
  ]);
  expect(actual).toBe(message);
}

async function selectFutureDate(page) {
  const input = page.locator('#mobile-departure');
  const date = await page.evaluate(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return [
      tomorrow.getFullYear(),
      String(tomorrow.getMonth() + 1).padStart(2, '0'),
      String(tomorrow.getDate()).padStart(2, '0'),
    ].join('-') + 'T12:00';
  });
  await input.fill(date);
  await page.getByRole('button', { name: /Continue/ }).click();
  return date;
}

async function selectSeat(page, seatId, gender) {
  await page.getByRole('button', { name: new RegExp(seatId + '$') }).click();
  if (gender) await setGender(page, seatId, gender);
}

async function setGender(page, seatId, gender) {
  const row = page.locator('.passenger-gender-row').filter({ hasText: seatId });
  await row.getByRole('button', { name: gender, exact: true }).click();
}

async function isolateExternalAssets(page) {
  // External map tiles and fonts are not dependencies of these UI assertions.
  await page.route(/https:\/\/([^/]+\.)?tile\.openstreetmap\.org\//, (route) => route.abort());
  await page.route(/https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) => route.abort());
}

test.beforeEach(async ({ page }) => {
  await isolateExternalAssets(page);
});

test('V1 routes, desktop navigation and role links', async ({ page }) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const [path, title] of routes) {
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
  }
  await page.getByRole('link', { name: 'Rides', exact: true }).click();
  await expect(page).toHaveURL(/\/rides$/);
  await page.getByRole('link', { name: /Get Started/ }).click();
  await page.getByRole('button', { name: /Choose Driver/ }).click();
  await expect(page).toHaveURL(/\/driver$/);
  await page.goto('/choose-role');
  await page.getByRole('button', { name: /Choose Passenger/ }).click();
  await expect(page).toHaveURL(/\/passenger$/);
});

test('V1 ride search, filters and reset', async ({ page }) => {
  await page.goto('/rides');
  const cards = page.locator('.rides-card');
  await expect(cards).toHaveCount(5);
  const search = page.getByPlaceholder(/Search driver/);
  await search.fill('  SARA ');
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText('Sara');
  await page.getByRole('button', { name: 'Danniyeh → Tripoli' }).click();
  await expect(page.getByText('No rides found')).toBeVisible();
  await page.getByRole('button', { name: 'Reset Search' }).click();
  await expect(cards).toHaveCount(5);
  await page.getByRole('button', { name: 'Tripoli → Danniyeh' }).click();
  await expect(cards).toHaveCount(2);
});

test.describe('V1 mobile booking behavior', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test('native date input, past-date validation, Back and preview reset', async ({ page }) => {
    await page.goto('/passenger');
    await openBooking(page);
    const input = page.locator('#mobile-departure');
    await expect(input).toBeVisible();
    await expect(input).toHaveAttribute('type', 'datetime-local');
    await expect(input).toHaveAttribute('step', '300');
    await expect(page.locator('.passenger-desktop-calendar')).toBeHidden();
    const next = page.getByRole('button', { name: /Continue/ });
    await expectAlert(page, next, 'Please select a future date and time.');
    await input.fill('2000-01-01T12:00');
    await expectAlert(page, next, 'Please select a future date and time.');
    const date = await selectFutureDate(page);
    await selectSeat(page, 'R2', 'Female');
    await page.getByRole('button', { name: /Back/ }).click();
    await expect(input).toHaveValue(date);
    await next.click();
    await page.getByRole('button', { name: /Review Ride/ }).click();
    await expect(page.locator('.passenger-ride-summary')).toContainText('R2: Female');
    await expect(page.locator('.passenger-ride-summary')).toContainText('booking preview');
    await page.getByRole('button', { name: /Finish Preview/ }).click();
    await openBooking(page);
    await expect(input).toHaveValue('');
  });

  test('seat and gender requirements and front row matching', async ({ page }) => {
    await page.goto('/passenger');
    await openBooking(page);
    await selectFutureDate(page);
    const review = page.getByRole('button', { name: /Review Ride/ });
    await expectAlert(page, review, 'Please select at least one seat.');
    await selectSeat(page, 'F1', 'Male');
    await selectSeat(page, 'F2');
    await expectAlert(page, review, 'Please select a gender for each seat.');
    await setGender(page, 'F2', 'Female');
    await expectAlert(page, review, 'Front seats must have the same gender.');
    await setGender(page, 'F2', 'Male');
    await review.click();
    await expect(page.locator('.passenger-ride-summary')).toContainText('F1: Male, F2: Male');
  });

  for (const pattern of ['MMM', 'MMF', 'MFM', 'MFF', 'FMM', 'FMF', 'FFM', 'FFF']) {
    test('rear row ' + pattern, async ({ page }) => {
      await page.goto('/passenger');
      await openBooking(page);
      await selectFutureDate(page);
      for (const [index, gender] of [...pattern].entries()) {
        await selectSeat(page, 'R' + (index + 1), gender === 'M' ? 'Male' : 'Female');
      }
      const review = page.getByRole('button', { name: /Review Ride/ });
      if (['MMM', 'MFF', 'FFM', 'FFF'].includes(pattern)) {
        await review.click();
        await expect(page.locator('.passenger-ride-summary')).toContainText('3 seats');
      } else {
        await expectAlert(page, review, 'This rear seating combination is not allowed.');
      }
    });
  }

  test('full-car preview bypasses gender and resets selections', async ({ page }) => {
    await page.goto('/passenger');
    await openBooking(page);
    await selectFutureDate(page);
    await selectSeat(page, 'F1', 'Male');
    const fullCar = page.getByRole('checkbox', { name: 'Book the entire car' });
    await fullCar.check();
    await expect(page.getByRole('button', { name: /F1$/ })).toBeDisabled();
    await expect(page.locator('.passenger-gender-section')).toBeHidden();
    await page.getByRole('button', { name: /Review Ride/ }).click();
    await expect(page.locator('.passenger-ride-summary')).toContainText('Equivalent to 3 seats');
    await page.getByRole('button', { name: 'Close booking' }).click();
    await openBooking(page);
    await selectFutureDate(page);
    await expect(fullCar).not.toBeChecked();
    await expect(page.locator('.passenger-car-seat.selected')).toHaveCount(0);
  });
});

test('V1 Leaflet controls, route swap and geolocation success', async ({ page, context }) => {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: 34.41, longitude: 35.94 });
  await page.goto('/passenger');
  await expect(page.locator('.leaflet-container')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Zoom in' })).toBeVisible();
  await page.getByRole('button', { name: /Swap Direction/ }).click();
  await expect(page.locator('.passenger-route-label')).toHaveText(/Tripoli.*Danniyeh/);
  await page.getByRole('button', { name: /Use My Location/ }).click();
  await expect(page.getByText('Location found')).toBeVisible();
  await expect(page.getByText('34.41000, 35.94000')).toBeVisible();
});

test('V1 geolocation denial is reported', async ({ page }) => {
  await page.addInitScript(() => {
    navigator.geolocation.getCurrentPosition = (_success, reject) => reject({ code: 1 });
  });
  await page.goto('/passenger');
  await page.getByRole('button', { name: /Use My Location/ }).click();
  await expect(page.getByText('Location permission denied.')).toBeVisible();
});

test('V1 accent persistence and mobile navigation', async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 852 });
  await page.goto('/');
  const menu = page.getByRole('button', { name: 'Toggle navigation menu' });
  await menu.click();
  await page.getByRole('button', { name: 'Customize website colors' }).click();
  await page.getByRole('button', { name: 'Choose Ocean Blue' }).click();
  await expect(page.locator('html')).toHaveCSS('--accent-color', '#38BDF8');
  await page.reload();
  await expect(page.locator('html')).toHaveCSS('--accent-color', '#38BDF8');
  await menu.click();
  await page.getByRole('link', { name: 'Contact', exact: true }).click();
  await expect(page).toHaveURL(/\/contact$/);
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
});

test('V1 Email and WhatsApp contact validation', async ({ page }) => {
  await page.goto('/contact');
  await page.getByRole('button', { name: /Open Message/ }).click();
  const send = page.getByRole('button', { name: /Send Message/ });
  await send.click();
  await expect(page.getByText('Please enter your name.')).toBeVisible();
  await expect(page.getByText('Email address is required.')).toBeVisible();
  await expect(page.getByText('Please write your message.')).toBeVisible();
  await page.getByLabel('Your name').fill('Demo Passenger');
  await page.getByLabel('Your message').fill('V1 baseline test');
  await page.getByLabel('Email address').fill('invalid');
  await send.click();
  await expect(page.getByText(/Enter a valid email/)).toBeVisible();
  await page.getByLabel('Email address').fill('example@example.com');
  await expectAlert(page, send, 'Demo only: Your message is ready!');
  await page.getByRole('button', { name: 'WhatsApp' }).click();
  await page.getByLabel('WhatsApp number').fill('12abc');
  await send.click();
  await expect(page.getByText(/number \(8 digits\)/)).toBeVisible();
  await page.getByLabel('WhatsApp number').fill('70123456');
  await expectAlert(page, send, 'Demo only: Your message is ready!');
});

const viewportWidths = [320, 375, 390, 393, 414, 430, 440, 480, 768, 820, 1024, 1280, 1440, 1920];

for (const width of viewportWidths) {
  test('V1 responsive smoke at ' + width + ' CSS pixels', async ({ page }) => {
    test.setTimeout(60_000);
    const height = width < 600 ? 844 : width > 1024 ? 800 : 1024;
    await page.setViewportSize({ width, height });
    for (const [path, title] of routes.slice(0, 7)) {
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      await expect(page.getByRole('heading', { name: title, level: 1 })).toBeVisible();
      const overflow = await page.evaluate(() =>
        document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect.soft(overflow, path + ' horizontal overflow').toBeLessThanOrEqual(1);
    }
    await page.goto('/passenger');
    await openBooking(page);
    await expect(page.getByRole('button', { name: /Continue/ })).toBeVisible();
    if (width <= 650) {
      await expect(page.locator('#mobile-departure')).toBeVisible();
    } else {
      await expect(page.locator('.passenger-desktop-calendar')).toBeVisible();
    }
  });
}

test.describe('V1 touch landscape booking', () => {
  test.use({ viewport: { width: 844, height: 390 }, hasTouch: true });

  test('schedule action remains reachable in landscape', async ({ page }) => {
    await page.goto('/passenger');
    await openBooking(page);
    const next = page.getByRole('button', { name: /Continue/ });
    await page.locator('.passenger-booking-sheet').evaluate((sheet) => {
      sheet.scrollTop = sheet.scrollHeight;
    });
    await expect(next).toBeInViewport();
    // Use hit-testing and a real touch event on this short, scrollable sheet.
    const target = () => next.evaluate((button) => {
      const rect = button.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      return { x, y, reachable: button.contains(document.elementFromPoint(x, y)) };
    });
    await expect.poll(async () => (await target()).reachable).toBe(true);
    const { x, y } = await target();
    await expectAlert(page, () => page.touchscreen.tap(x, y), 'Please select a future date and time.');
  });
});

for (const deviceName of ['iPhone 14 Pro', 'Pixel 7', 'iPad Mini', 'iPad Pro 11']) {
  test('V1 touch navigation and scheduling on emulated ' + deviceName, async ({ browser, browserName, baseURL }) => {
    test.skip(browserName === 'firefox', 'Firefox does not support Playwright mobile emulation.');
    const context = await browser.newContext({ ...devices[deviceName], baseURL });
    try {
      const page = await context.newPage();
      await isolateExternalAssets(page);
      await page.goto('/');
      const menu = page.getByRole('button', { name: 'Toggle navigation menu' });
      if (await menu.isVisible()) await menu.tap();
      await page.getByRole('link', { name: /Get Started/ }).tap();
      await page.getByRole('button', { name: /Choose Passenger/ }).tap();
      await expect(page).toHaveURL(/\/passenger$/);
      await page.getByRole('button', { name: /Schedule a Ride/ }).tap();
      const next = page.getByRole('button', { name: /Continue/ });
      await page.locator('.passenger-booking-sheet').evaluate((sheet) => {
        sheet.scrollTop = sheet.scrollHeight;
      });
      await expect(next).toBeInViewport();
      if (devices[deviceName].viewport.width <= 650) {
        await expect(page.locator('#mobile-departure')).toBeVisible();
      } else {
        await expect(page.locator('.passenger-desktop-calendar')).toBeVisible();
      }
    } finally {
      await context.close();
    }
  });
}
