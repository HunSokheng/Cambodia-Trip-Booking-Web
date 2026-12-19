import { expect, test } from '@playwright/test';

test('customer registration and password recovery pages explain the integration gate', async ({
  page,
}) => {
  await page.goto('/auth/register');
  await expect(page.getByRole('heading', { name: 'Create your customer account' })).toBeVisible();
  await expect(page.getByRole('status')).toContainText('Identity services are not connected');
  await expect(page).toHaveTitle(/Create account/);

  await page.goto('/auth/forgot-password');
  await expect(page.getByRole('heading', { name: 'Reset your password' })).toBeVisible();
  await expect(page.getByRole('status')).toContainText('Identity services are not connected');
});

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
    await expect(page).toHaveURL(/\/auth\/sign-in$/);
    await expect(page.getByRole('heading', { name: 'Welcome back.' })).toBeVisible();
  }
});

test('browser title follows the selected Khmer locale', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Switch language to Khmer/ }).click();
  await page.goto('/faq');
  await expect(page).toHaveTitle(/សំណួរញឹកញាប់/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'km');
});
