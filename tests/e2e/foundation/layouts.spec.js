import { devices, expect, test } from '@playwright/test';

const widths = [320, 375, 390, 393, 414, 430, 440, 480, 768, 820, 1024, 1280, 1440, 1920];

test.beforeEach(async ({ page }) => {
  await page.route(/https:\/\/(?:[^/]+\.)?tile\.openstreetmap\.org\//, (route) => route.abort());
  await page.route(/https:\/\/fonts\.(?:googleapis|gstatic)\.com\//, (route) => route.abort());
});

async function openAppearance(page) {
  const navigation = page.getByRole('button', { name: 'Toggle navigation menu' });
  const trigger = page.getByRole('button', { name: 'Customize website colors' });
  if (!(await trigger.isVisible()) && await navigation.isVisible()) await navigation.click();
  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'Appearance' });
  await expect(dialog).toBeVisible();
  return { dialog, trigger };
}

test('shared routes link only to available features and workspace rail collapses', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const publicNav = page.getByRole('navigation', { name: 'Primary navigation' });
  await expect(publicNav.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
  await publicNav.getByRole('link', { name: 'Rides' }).click();
  await expect(page).toHaveURL(/\/rides$/);
  await expect(publicNav.getByRole('link', { name: 'Rides' })).toHaveAttribute('aria-current', 'page');
  await page.goto('/passenger');
  const passengerNav = page.getByRole('navigation', { name: 'Passenger navigation' });
  await expect(passengerNav.getByRole('link', { name: 'Passenger' })).toHaveAttribute('aria-current', 'page');
  await expect(passengerNav.getByRole('link', { name: 'My bookings' })).toHaveAttribute('href', '/passenger/bookings');
  await page.getByRole('button', { name: 'Collapse sidebar' }).click();
  await expect(page.getByRole('button', { name: 'Expand sidebar' })).toHaveAttribute('aria-expanded', 'false');
  await expect(passengerNav.getByRole('link', { name: 'My bookings' })).toBeVisible();
  await page.getByRole('button', { name: 'Expand sidebar' }).click();
  await expect(page.getByRole('button', { name: 'Collapse sidebar' })).toHaveAttribute('aria-expanded', 'true');
  await page.goto('/driver');
  const captainNav = page.getByRole('navigation', { name: 'Captain Hub navigation' });
  await expect(captainNav.getByRole('link', { name: 'Captain Hub' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('heading', { name: 'Scheduled departures' })).toBeVisible();
  await expect(captainNav.getByRole('link', { name: 'Passenger view' })).toHaveAttribute('href', '/passenger');
});

test('migrates V1 accent, follows System, and keeps mobile and desktop appearance in sync', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() => {
    if (!localStorage.getItem('khedni-accent')) localStorage.setItem('khedni-accent', '#A78BFA');
  });
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  const root = page.locator('html');
  let { dialog } = await openAppearance(page);
  await expect(dialog.getByRole('button', { name: 'Choose Lavender' })).toHaveAttribute('aria-pressed', 'true');
  await dialog.getByRole('button', { name: 'System', exact: true }).click();
  await expect(root).toHaveAttribute('data-theme', 'light');
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(root).toHaveAttribute('data-theme', 'dark');
  await dialog.getByRole('button', { name: 'Light', exact: true }).click();
  await expect(root).toHaveAttribute('data-theme', 'light');
  await dialog.getByRole('button', { name: 'Choose Rose' }).click();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await page.setViewportSize({ width: 390, height: 844 });
  ({ dialog } = await openAppearance(page));
  await expect(dialog.getByRole('button', { name: 'Light', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(dialog.getByRole('button', { name: 'Choose Rose' })).toHaveAttribute('aria-pressed', 'true');
  await dialog.getByRole('button', { name: 'Dark', exact: true }).click();
  await dialog.getByRole('button', { name: 'Choose Emerald' }).click();
  await page.reload();
  await expect(root).toHaveAttribute('data-theme', 'dark');
  await expect(root).toHaveCSS('--accent-color', '#34D399');
  await page.goto('/driver');
  ({ dialog } = await openAppearance(page));
  await expect(dialog.getByRole('button', { name: 'Choose Emerald' })).toHaveAttribute('aria-pressed', 'true');
  await expect(dialog.getByRole('button', { name: /^Choose / })).toHaveCount(6);
});

test('mobile navigation supports Escape and follows workspace links', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/driver');
  const toggle = page.getByRole('button', { name: 'Toggle navigation menu' });
  await toggle.focus();
  await page.keyboard.press('Enter');
  const navigation = page.getByRole('navigation', { name: 'Mobile navigation' });
  await expect(navigation).toBeVisible();
  await expect(navigation.getByRole('link', { name: 'Captain Hub' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(navigation).toBeHidden();
  await expect(toggle).toBeFocused();
  await toggle.click();
  await navigation.getByRole('link', { name: 'Passenger view' }).click();
  await expect(page).toHaveURL(/\/passenger$/);
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});

test('native dialog contains focus, closes on Escape and restores its trigger', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/driver');
  const { dialog, trigger } = await openAppearance(page);
  await expect(dialog.getByRole('button', { name: 'Close dialog' })).toBeFocused();
  await page.locator('button[aria-label="Workspace profile"]').focus();
  await expect(dialog.getByRole('button', { name: 'Close dialog' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('button', { name: 'Dark', exact: true })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('reduced motion disables shared transitions without hiding controls', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/driver');
  await expect(page.locator('[data-workspace="captain"]')).toHaveCSS('transition-duration', '0s');
  const { dialog } = await openAppearance(page);
  await expect(dialog).toHaveCSS('animation-duration', '0s');
  await dialog.getByRole('button', { name: 'Close dialog' }).click();
  await expect(dialog).toBeHidden();
});

for (const [path, region] of [['/', '.public-header'], ['/passenger', '.workspace-header'], ['/driver', '.workspace-header']]) {
  test('shell fits all approved widths on ' + path, async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto(path);
    for (const width of widths) {
      await page.setViewportSize({ width, height: width < 768 ? 844 : 900 });
      const shell = page.locator(region);
      await expect(shell).toBeVisible();
      const geometry = await shell.evaluate((element) => ({
        documentOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        shellOverflow: element.scrollWidth - element.clientWidth,
      }));
      expect.soft(geometry.documentOverflow, `${width}px: page width`).toBeLessThanOrEqual(1);
      expect.soft(geometry.shellOverflow, `${width}px: shell width`).toBeLessThanOrEqual(1);
    }
    await page.setViewportSize({ width: 844, height: 390 });
    await expect(page.locator(region)).toBeInViewport();
  });
}

for (const [label, profile] of [
  ['iPhone 16 Pro Max', devices['iPhone 16 Pro Max']],
  ['iPad Air sized tablet', { ...devices['iPad Mini'], viewport: { width: 820, height: 1180 }, screen: { width: 820, height: 1180 } }],
]) {
  test(`booking controls fit the emulated ${label} in portrait and landscape`, async ({ browser, browserName, baseURL }) => {
    test.skip(browserName === 'firefox', 'Firefox does not support Playwright mobile emulation.');
    const context = await browser.newContext({ ...profile, baseURL });
    try {
      const page = await context.newPage();
      await page.route(/https:\/\/(?:[^/]+\.)?tile\.openstreetmap\.org\//, (route) => route.abort());
      await page.route(/https:\/\/fonts\.(?:googleapis|gstatic)\.com\//, (route) => route.abort());
      await page.goto('/passenger/preview');
      const schedule = page.getByRole('button', { name: /Schedule a Ride/ });
      const zoom = page.getByRole('button', { name: 'Zoom in' });
      await expect(schedule).toBeInViewport();
      const scheduleBox = await schedule.boundingBox();
      const zoomBox = await zoom.boundingBox();
      expect(
        zoomBox.x >= scheduleBox.x + scheduleBox.width ||
        zoomBox.y + zoomBox.height <= scheduleBox.y,
      ).toBe(true);
      await schedule.tap();
      if (profile.viewport.width <= 650) await expect(page.locator('#mobile-departure')).toBeVisible();
      const close = page.getByRole('button', { name: 'Close booking' });
      await page.locator('.passenger-booking-sheet').evaluate((sheet) =>
        Promise.allSettled(sheet.getAnimations().map((animation) => animation.finished)),
      );
      const touchTarget = () => close.evaluate((button) => {
        const rect = button.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        return { x, y, reachable: button.contains(document.elementFromPoint(x, y)) };
      });
      await expect.poll(async () => (await touchTarget()).reachable).toBe(true);
      const { x, y } = await touchTarget();
      await page.touchscreen.tap(x, y);
      await expect(close).toBeHidden();
      await page.setViewportSize({ width: profile.viewport.height, height: profile.viewport.width });
      await expect(schedule).toBeInViewport();
      const overflow = await page.evaluate(() =>
        document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);
      if (label === 'iPhone 16 Pro Max') {
        await schedule.tap();
        await expect(page.locator('#mobile-departure')).toBeVisible();
        await expect(page.locator('.passenger-desktop-calendar')).toBeHidden();
      }
    } finally {
      await context.close();
    }
  });
}
