import { expect, test } from '@playwright/test';

test.describe('Public discovery routes', () => {
  test('filters destination fixtures and opens a destination detail page', async ({ page }) => {
    await page.goto('/destinations');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Discover destinations' }),
    ).toBeVisible();

    await page.getByRole('searchbox').fill('Koh Rong');
    await expect(
      page.getByRole('heading', {
        level: 2,
        name: 'Koh Rong',
        exact: true,
      }),
    ).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'Angkor Wat' })).toHaveCount(0);

    await page.getByRole('link', { name: /View details/ }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Koh Rong' })).toBeVisible();
  });

  test('shows tour packages and a clearly labelled non-transactional trip detail', async ({
    page,
  }) => {
    await page.goto('/tour-packages');
    await expect(page.getByRole('heading', { level: 1, name: 'Tour packages' })).toBeVisible();
    await page.getByRole('link', { name: /Angkor cultural discovery/ }).click();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Angkor cultural discovery' }),
    ).toBeVisible();
    await expect(page.getByText('Price to be confirmed')).toBeVisible();
  });

  test('supports Khmer language selection and persists it after reload', async ({ page }) => {
    await page.goto('/destinations');
    await page.getByRole('button', { name: 'Switch language to Khmer' }).click();

    await expect(page.getByRole('heading', { level: 1, name: 'ស្វែងរកគោលដៅទេសចរណ៍' })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading', { level: 1, name: 'ស្វែងរកគោលដៅទេសចរណ៍' })).toBeVisible();
  });

  test('exposes the mobile navigation and legal placeholders', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.getByRole('button', { name: 'Open navigation menu' }).click();
    await expect(page.locator('#mobile-navigation')).toBeVisible();

    await page.goto('/terms');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Terms and conditions' }),
    ).toBeVisible();
    await expect(page.getByText(/requires approved legal content/i)).toBeVisible();
  });

  test('passes a home search query into the public catalog', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('searchbox').fill('Koh Rong');
    await page.getByRole('button', { name: /Search trips/ }).click();
    await expect.poll(() => new URL(page.url()).searchParams.get('q')).toBe('Koh Rong');
    await expect(
      page.getByRole('heading', {
        level: 2,
        name: 'Koh Rong',
        exact: true,
      }),
    ).toBeVisible();
  });
});
