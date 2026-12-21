import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { readRuntimeEnvironment } from './staging-env';

const adminEmail = readRuntimeEnvironment('STAGING_ADMIN_EMAIL');
const adminPassword = readRuntimeEnvironment('STAGING_ADMIN_PASSWORD');
const customerEmail = readRuntimeEnvironment('STAGING_CUSTOMER_EMAIL');
const customerPassword = readRuntimeEnvironment('STAGING_CUSTOMER_PASSWORD');
const operatorEmail = readRuntimeEnvironment('STAGING_OPERATOR_EMAIL');
const operatorPassword = readRuntimeEnvironment('STAGING_OPERATOR_PASSWORD');
const superAdminEmail = readRuntimeEnvironment('STAGING_SUPER_ADMIN_EMAIL');
const superAdminPassword = readRuntimeEnvironment('STAGING_SUPER_ADMIN_PASSWORD');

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
  returnUrl: '/admin' | '/account' | '/',
): Promise<void> {
  await page.goto(`/auth/sign-in?returnUrl=${encodeURIComponent(returnUrl)}`);
  await expect(page.getByRole('heading', { name: 'Welcome back.' })).toBeVisible();
  await page.getByLabel('Email address').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL((url) => url.pathname === returnUrl, { timeout: 30_000 });
  await expect(page.locator('main')).toBeVisible();
}

function waitForApiGet(page: Page, path: string) {
  return page.waitForResponse((response) => response.url().includes(path));
}

test('Staging admin can sign in and customer-only access is denied', async ({ page }) => {
  await signIn(
    page,
    requireCredential(adminEmail, 'STAGING_ADMIN_EMAIL'),
    requireCredential(adminPassword, 'STAGING_ADMIN_PASSWORD'),
    '/admin',
  );

  const customerDirectoryResponse = waitForApiGet(page, '/v1/admin/customers');
  await page.goto('/admin/customers');
  const customerDirectory = await customerDirectoryResponse;
  expect(customerDirectory.request().method()).toBe('GET');
  expect(customerDirectory.status()).toBe(200);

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

  const favoritesResponse = waitForApiGet(page, '/v1/favorites');
  await page.goto('/account/saved');
  const favorites = await favoritesResponse;
  expect(favorites.request().method()).toBe('GET');
  expect(favorites.status()).toBe(200);

  const bookingsResponse = waitForApiGet(page, '/v1/bookings');
  await page.goto('/account/bookings');
  const bookings = await bookingsResponse;
  expect(bookings.request().method()).toBe('GET');
  expect(bookings.status()).toBe(200);

  await page.goto('/admin');
  await expect(page).toHaveURL((url) => url.pathname === '/forbidden');
  await expect(page.locator('main')).toBeVisible();
});

test('Staging operator can sign in but cannot access customer or admin routes', async ({
  page,
}) => {
  test.skip(
    !operatorEmail || !operatorPassword,
    'Configure STAGING_OPERATOR_EMAIL and STAGING_OPERATOR_PASSWORD to run this live-role test.',
  );

  await signIn(
    page,
    requireCredential(operatorEmail, 'STAGING_OPERATOR_EMAIL'),
    requireCredential(operatorPassword, 'STAGING_OPERATOR_PASSWORD'),
    '/',
  );

  await page.goto('/account');
  await expect(page).toHaveURL((url) => url.pathname === '/forbidden');
  await page.goto('/admin');
  await expect(page).toHaveURL((url) => url.pathname === '/forbidden');
});

test('Staging super admin can sign in and customer-only access is denied', async ({ page }) => {
  test.skip(
    !superAdminEmail || !superAdminPassword,
    'Configure STAGING_SUPER_ADMIN_EMAIL and STAGING_SUPER_ADMIN_PASSWORD to run this live-role test.',
  );

  await signIn(
    page,
    requireCredential(superAdminEmail, 'STAGING_SUPER_ADMIN_EMAIL'),
    requireCredential(superAdminPassword, 'STAGING_SUPER_ADMIN_PASSWORD'),
    '/admin',
  );

  await page.goto('/account');
  await expect(page).toHaveURL((url) => url.pathname === '/forbidden');
});
