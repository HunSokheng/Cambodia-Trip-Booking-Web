import { expect, test } from '@playwright/test';

// prettier-ignore
test('customer registration and password recovery render their real forms', async ({ page }) => {
  await page.goto('/auth/register');
  await expect(page.getByRole('heading', { name: 'Create your customer account' })).toBeVisible();
  await expect(page.getByLabel('Full name')).toBeVisible();
  await expect(page.getByLabel('Email address')).toBeVisible();
  await expect(page.getByLabel('Password')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Create account' })).toBeDisabled();
  await expect(page).toHaveTitle(/Create account/);

  await page.goto('/auth/forgot-password');
  await expect(page.getByRole('heading', { name: 'Reset your password' })).toBeVisible();
  await expect(page.getByLabel('Email address')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Send reset link' })).toBeDisabled();
});

// prettier-ignore
test('customer and administration routes require an authenticated role', async ({ page }) => {
  const protectedRoutes = [
    '/account',
    '/account/profile',
    '/account/saved',
    '/account/bookings',
    '/account/bookings/cancellation',
    '/account/bookings/booking-example',
    '/account/payments',
    '/account/notifications',
    '/account/support',
    '/admin',
    '/admin/destinations',
    '/admin/packages',
    '/admin/schedules',
    '/admin/availability',
    '/admin/bookings',
    '/admin/customers',
    '/admin/payments',
    '/admin/refunds',
    '/admin/users',
    '/admin/roles',
    '/admin/reports',
    '/admin/audit-logs',
    '/admin/settings',
  ];

  for (const route of protectedRoutes) {
    await page.goto(route);
    await expect(page).toHaveURL(
      (url) => url.pathname === '/auth/sign-in' && url.searchParams.get('returnUrl') === route,
    );
    await expect(page.getByRole('heading', { name: 'Welcome back.' })).toBeVisible();
  }
});

// prettier-ignore
test('browser title follows the selected Khmer locale', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Switch language to Khmer/ }).click();
  await page.goto('/faq');
  await expect(page).toHaveTitle(/សំណួរញឹកញាប់/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'km');
});

// prettier-ignore
test('guest access works on mobile without creating a session', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/auth/sign-in');
  await expect(page.getByRole('heading', { name: 'Welcome back.' })).toBeVisible();
  await expect(page.getByLabel('Email address')).toBeVisible();
  await expect(page.getByLabel('Password')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sign in' })).toBeDisabled();
  await expect
    .poll(() => page.locator('figure img').evaluate((el) => (el as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);
  await page.getByRole('button', { name: 'ខ្មែរ' }).click();
  await expect(page.getByRole('heading')).toHaveText('សូមស្វាគមន៍មកវិញ');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  await page.getByRole('button', { name: 'English' }).click();
  await page.getByRole('link', { name: 'Continue as guest' }).click();
  await expect(page).toHaveURL(/\/destinations$/);
  await page.goto('/account');
  await expect(page).toHaveURL(
    (url) => url.pathname === '/auth/sign-in' && url.searchParams.get('returnUrl') === '/account',
  );
});
