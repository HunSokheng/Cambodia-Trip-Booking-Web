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

test('Staging customer can create and cancel a booking request', async ({ page }) => {
  test.skip(
    !customerEmail || !customerPassword,
    'Configure STAGING_CUSTOMER_EMAIL and STAGING_CUSTOMER_PASSWORD to run this booking test.',
  );

  await signIn(
    page,
    requireCredential(customerEmail, 'STAGING_CUSTOMER_EMAIL'),
    requireCredential(customerPassword, 'STAGING_CUSTOMER_PASSWORD'),
    '/account',
  );

  await page.goto('/trips/qa_staging_trip_20261222');
  await expect(page.getByRole('heading', { name: 'Request this trip' })).toBeVisible();

  const departureDate = page.getByLabel('Departure date');
  const earliestDate = await departureDate.getAttribute('min');
  expect(earliestDate).toBeTruthy();
  await departureDate.fill(earliestDate!);
  await page.getByLabel('Travellers').fill('2');
  await page.getByLabel('Full name').fill('Staging Booking QA');
  await page.getByLabel('Email', { exact: true }).fill(customerEmail!);
  await page.getByLabel('Phone').fill('+85512345678');
  await page.getByLabel('Special requests (optional)').fill('Automated staging booking test');

  const createResponsePromise = page.waitForResponse(
    (response) =>
      response.url().includes('/v1/bookings') &&
      response.request().method() === 'POST' &&
      !response.url().includes('/cancel'),
  );
  await page.getByRole('button', { name: 'Submit booking request' }).click();
  const createResponse = await createResponsePromise;
  expect(createResponse.status()).toBe(200);

  const createdBooking = (await createResponse.json()) as { id?: string };
  expect(createdBooking.id).toMatch(/^[0-9a-f-]{36}$/i);

  const bookingsResponsePromise = page.waitForResponse(
    (response) =>
      response.url().includes('/v1/bookings') && response.request().method() === 'GET',
  );
  await page.goto('/account/bookings');
  const bookingsResponse = await bookingsResponsePromise;
  expect(bookingsResponse.status()).toBe(200);

  const bookingCard = page
    .locator('article.booking')
    .filter({ hasText: `#${createdBooking.id!.slice(0, 8)}` });
  await expect(bookingCard).toBeVisible();
  page.once('dialog', (dialog) => dialog.accept());

  const cancelResponsePromise = page.waitForResponse(
    (response) =>
      response.url().includes('/v1/bookings/cancel') &&
      response.request().method() === 'POST',
  );
  await bookingCard.getByRole('button', { name: 'Cancel booking' }).click();
  const cancelResponse = await cancelResponsePromise;
  expect(cancelResponse.status()).toBe(200);
  await expect(bookingCard).toContainText('cancelled');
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
