import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

const API_ORIGIN = 'https://cambodia-trip-booking-staging-api.onrender.com';

async function authenticateAs(page: Page, role: 'admin' | 'traveller'): Promise<void> {
  page.on('console', (message) => {
    if (message.type() === 'error') {
      console.log(`Browser console error: ${message.text()}`);
    }
  });
  page.on('pageerror', (error) => console.log(`Browser page error: ${error.message}`));
  page.on('requestfailed', (request) => {
    console.log(`Browser request failed: ${request.url()} - ${request.failure()?.errorText}`);
  });

  await page.addInitScript(() => {
    const claims = {
      sub: 'portal-e2e-user',
      exp: Math.floor(Date.now() / 1000) + 3600,
      email: 'portal-e2e@example.test',
      user_metadata: { full_name: 'Portal E2E User' },
    };
    const payload = btoa(JSON.stringify(claims))
      .replaceAll('+', '-')
      .replaceAll('/', '_')
      .replaceAll('=', '');
    sessionStorage.setItem(
      'cambodia-trip-booking.auth.access-token',
      `e30.${payload}.test-signature`,
    );
  });

  await page.route(`${API_ORIGIN}/**`, async (route) => {
    const request = route.request();
    console.log(`Mock API request: ${request.method()} ${request.url()}`);
    const origin = request.headers()['origin'] ?? 'http://127.0.0.1:4201';
    const corsHeaders = {
      'access-control-allow-origin': origin,
      'access-control-allow-headers': 'authorization,content-type',
      'access-control-allow-methods': 'GET,POST,PATCH,DELETE,OPTIONS',
      'access-control-allow-credentials': 'true',
    };

    if (request.method() === 'OPTIONS') {
      await route.fulfill({ status: 204, headers: corsHeaders });
      return;
    }

    const path = new URL(request.url()).pathname;
    let responseBody: unknown = [];

    if (path === '/v1/me/role') {
      responseBody = role;
    } else if (path === '/v1/profile') {
      responseBody = [
        {
          display_name: 'Portal E2E User',
          phone: '+855 12 345 678',
          contact_email: 'portal-e2e@example.test',
          home_country: 'Cambodia',
        },
      ];
    }

    await route.fulfill({
      status: 200,
      headers: corsHeaders,
      contentType: 'application/json',
      body: JSON.stringify(responseBody),
    });
  });
}

async function expectNoHorizontalOverflow(page: Page, route: string): Promise<void> {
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
    console.log(`Portal overflow ${route} at 390px: ${JSON.stringify(overflowElements)}`);
  }

  expect(documentWidth, `Portal route ${route} at 390px`).toBeLessThanOrEqual(390);
}

test('authenticated admin can navigate every administration page on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await authenticateAs(page, 'admin');
  await page.goto('/admin');
  console.log(`Admin initial URL: ${page.url()} body: ${(await page.locator('body').innerText()).slice(0, 1200)}`);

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

  for (const [route, heading] of pages) {
    if (route !== '/admin') {
      await page.locator(`nav a[href="${route}"]`).click();
    }
    await expect(page).toHaveURL((url) => url.pathname === route);
    await expect(
      page.getByRole('heading', { level: 1, name: heading, exact: true }),
    ).toBeVisible();
    await expectNoHorizontalOverflow(page, route);
  }
});

test('authenticated customer can navigate every customer page on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await authenticateAs(page, 'traveller');
  await page.goto('/account');
  console.log(`Customer initial URL: ${page.url()} body: ${(await page.locator('body').innerText()).slice(0, 1200)}`);

  const pages = [
    ['/account', 'Your travel account'],
    ['/account/profile', 'My profile'],
    ['/account/saved', 'Saved destinations and trips'],
    ['/account/bookings', 'Booking history'],
    ['/account/payments', 'Payment history'],
    ['/account/notifications', 'Notifications'],
    ['/account/support', 'Customer support'],
  ] as const;

  for (const [route, heading] of pages) {
    if (route !== '/account') {
      await page.locator(`nav a[href="${route}"]`).click();
    }
    await expect(page).toHaveURL((url) => url.pathname === route);
    await expect(
      page.getByRole('heading', { level: 1, name: heading, exact: true }),
    ).toBeVisible();
    await expectNoHorizontalOverflow(page, route);
  }

  await page.goto('/account/bookings/cancellation');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Cancellation request', exact: true }),
  ).toBeVisible();
  await expectNoHorizontalOverflow(page, '/account/bookings/cancellation');

  await page.goto('/account/bookings/portal-e2e-booking');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Booking details', exact: true }),
  ).toBeVisible();
  await expectNoHorizontalOverflow(page, '/account/bookings/:id');
});
