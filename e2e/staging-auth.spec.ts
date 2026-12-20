import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readRuntimeEnvironment } from './staging-env';

const adminEmail = readRuntimeEnvironment('STAGING_ADMIN_EMAIL');
const adminPassword = readRuntimeEnvironment('STAGING_ADMIN_PASSWORD');
const customerEmail = readRuntimeEnvironment('STAGING_CUSTOMER_EMAIL');
const customerPassword = readRuntimeEnvironment('STAGING_CUSTOMER_PASSWORD');

function requireCredential(value: string | undefined, name: string): string {
  if (!value) {
    throw new Error(`Required GitHub Actions secret ${name} is missing or empty.`);
  }
  return value;
}

async function signIn(
  page: Page,
  email: string,
  password: string,
  returnUrl: '/admin' | '/account',
): Promise<void> {
  await page.goto(`/auth/sign-in?returnUrl=${encodeURIComponent(returnUrl)}`);
  await expect(page.getByRole('heading', { name: 'Welcome back.' })).toBeVisible();
  await page.getByLabel('Email address').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL((url) => url.pathname === returnUrl, { timeout: 30_000 });
  await expect(page.locator('main')).toBeVisible();
}

test('Staging admin can sign in and customer-only access is denied', async ({ page }) => {
  await signIn(
    page,
    requireCredential(adminEmail, 'STAGING_ADMIN_EMAIL'),
    requireCredential(adminPassword, 'STAGING_ADMIN_PASSWORD'),
    '/admin',
  );

  await page.goto('/account');
  await expect(page).toHaveURL((url) => url.pathname === '/forbidden');
  await expect(page.locator('main')).toBeVisible();
});

test('Staging customer can sign in and admin access is denied', async ({ page }) => {
  await signIn(
    page,
    requireCredential(customerEmail, 'STAGING_CUSTOMER_EMAIL'),
    requireCredential(customerPassword, 'STAGING_CUSTOMER_PASSWORD'),
    '/account',
  );

  await page.goto('/admin');
  await expect(page).toHaveURL((url) => url.pathname === '/forbidden');
  await expect(page.locator('main')).toBeVisible();
});


test(
  'Staging admin can navigate every administration page without stale route content',
  async ({ page }) => {
    test.setTimeout(180_000);
    await signIn(
      page,
      requireCredential(adminEmail, 'STAGING_ADMIN_EMAIL'),
      requireCredential(adminPassword, 'STAGING_ADMIN_PASSWORD'),
      '/admin',
    );

    const pages = [
      ['/admin', 'Operations overview'],
      ['/admin/destinations', 'Destination management'],
      ['/admin/packages', 'Tour package management'],
      ['/admin/schedules', 'Trip schedule management'],
      ['/admin/availability', 'Availability management'],
      ['/admin/bookings', 'Booking management'],
      ['/admin/customers', 'Customer management'],
      ['/admin/payments', 'Payment verification'],
      ['/admin/refunds', 'Refund management'],
      ['/admin/users', 'User management'],
      ['/admin/roles', 'Roles and permissions'],
      ['/admin/reports', 'Reports'],
      ['/admin/audit-logs', 'Audit logs'],
      ['/admin/settings', 'System settings'],
    ] as const;

    await page.setViewportSize({ width: 390, height: 844 });
    for (const [route, heading] of pages) {
      const navigationLink = page.locator(`nav a[href="${route}"]`);
      await navigationLink.click();
      await expect(page).toHaveURL((url) => url.pathname === route);
      await expect(
        page.getByRole('heading', { level: 1, name: heading, exact: true }),
      ).toBeVisible();
      const documentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(documentWidth, `Admin route ${route} at 390px`).toBeLessThanOrEqual(390);
    }
  },
);

test(
  'Staging customer can navigate every customer page without stale route content',
  async ({ page }) => {
    test.setTimeout(180_000);
    await signIn(
      page,
      requireCredential(customerEmail, 'STAGING_CUSTOMER_EMAIL'),
      requireCredential(customerPassword, 'STAGING_CUSTOMER_PASSWORD'),
      '/account',
    );

    const pages = [
      ['/account', 'Your travel account'],
      ['/account/profile', 'My profile'],
      ['/account/saved', 'Saved destinations and trips'],
      ['/account/bookings', 'Booking history'],
      ['/account/payments', 'Payment history'],
      ['/account/notifications', 'Notifications'],
      ['/account/support', 'Customer support'],
    ] as const;

    await page.setViewportSize({ width: 390, height: 844 });
    for (const [route, heading] of pages) {
      const navigationLink = page.locator(`nav a[href="${route}"]`);
      await navigationLink.click();
      await expect(page).toHaveURL((url) => url.pathname === route);
      await expect(
        page.getByRole('heading', { level: 1, name: heading, exact: true }),
      ).toBeVisible();
      const documentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      if (documentWidth > 390) {
        const overflowElements = await page.evaluate(() => {
          const viewportWidth = window.innerWidth;
          return Array.from(document.body.querySelectorAll('*'))
            .map((element) => {
              const htmlElement = element as HTMLElement;
              const rect = htmlElement.getBoundingClientRect();
              return {
                tag: htmlElement.tagName,
                className: String(htmlElement.className),
                id: htmlElement.id,
                text: (htmlElement.innerText ?? '').slice(0, 80),
                left: Math.round(rect.left),
                right: Math.round(rect.right),
                width: Math.round(rect.width),
                viewportWidth,
              };
            })
            .filter((element) => element.right > viewportWidth + 1 || element.left < -1)
            .slice(0, 30);
        });
        console.log(`Customer overflow ${route} at 390px: ${JSON.stringify(overflowElements)}`);
      }
      expect(documentWidth, `Customer route ${route} at 390px`).toBeLessThanOrEqual(390);
    }

    await page.goto('/account/bookings/cancellation');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Cancellation request', exact: true }),
    ).toBeVisible();
    await page.goto('/account/bookings/staging-route-check');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Booking details', exact: true }),
    ).toBeVisible();
  },
);
