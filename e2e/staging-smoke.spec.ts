import { expect, test } from '@playwright/test';

const publicRoutes = [
  '/',
  '/destinations',
  '/destinations/angkor-wat',
  '/tour-packages',
  '/trips/angkor-cultural-discovery',
  '/search?q=Koh%20Rong',
  '/about',
  '/contact',
  '/faq',
  '/terms',
  '/privacy',
  '/this-page-does-not-exist',
];

test('Staging public homepage loads successfully', async ({ page }) => {
  const response = await page.goto('/');
  expect(response, 'The staging homepage should return an HTTP response.').not.toBeNull();
  expect(response?.status()).toBe(200);
  await expect(page.locator('main')).toBeVisible();
});

test('every public Staging route returns successfully and renders a page heading', async ({
  page,
}) => {
  test.setTimeout(180_000);

  for (const route of publicRoutes) {
    const response = await page.goto(route, { waitUntil: 'domcontentloaded' });
    expect(response, `Staging route ${route} should return an HTTP response.`).not.toBeNull();
    expect(response?.status(), `Staging route ${route} should return HTTP 200.`).toBe(200);
    await expect(
      page.getByRole('heading', { level: 1 }).first(),
      `Staging route ${route} should render a visible page heading.`,
    ).toBeVisible();
  }
});

test('Staging sign-in page exposes accessible authentication controls', async ({ page }) => {
  const response = await page.goto('/auth/sign-in');
  expect(response, 'The staging sign-in page should return an HTTP response.').not.toBeNull();
  expect(response?.status()).toBe(200);

  await expect(page.getByRole('heading', { name: 'Welcome back.' })).toBeVisible();
  await expect(page.getByLabel('Email address')).toBeVisible();
  await expect(page.getByLabel('Password')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Forgot password?' })).toHaveAttribute(
    'href',
    '/auth/forgot-password',
  );
});
