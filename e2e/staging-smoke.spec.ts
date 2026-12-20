import { expect, test } from '@playwright/test';

test('Staging public homepage loads successfully', async ({ page }) => {
  const response = await page.goto('/');
  expect(response, 'The staging homepage should return an HTTP response.').not.toBeNull();
  expect(response?.status()).toBe(200);
  await expect(page.locator('main')).toBeVisible();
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
