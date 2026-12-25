import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('Public website', () => {
  test('renders the landing page and supports light/dark theme switching', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Find your own', {
      timeout: 15_000,
    });

    const themeToggle = page.getByRole('button', { name: 'Dark mode' });
    await expect(themeToggle).toHaveAttribute('aria-pressed', 'false');
    await themeToggle.click();

    await expect(page.getByRole('button', { name: 'Light mode' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.getByRole('button', { name: 'Light mode' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('loads the homepage hero image from the bundled local asset', async ({ page }) => {
    await page.goto('/');
    const response = await page.request.get('/angkor-wat.jpg');

    expect(response.ok()).toBeTruthy();
    expect(response.headers()['content-type']).toContain('image/jpeg');

    const heroImage = page.locator('.hero-visual img.hero-image');
    await expect(heroImage).toHaveAttribute('src', '/angkor-wat.jpg');
    await expect
      .poll(() => heroImage.evaluate((image: HTMLImageElement) => image.naturalWidth))
      .toBeGreaterThan(0);
  });

  test('does not introduce horizontal overflow at a mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Find your own', {
      timeout: 15_000,
    });

    const documentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(documentWidth).toBeLessThanOrEqual(390);
  });

  test('has no automated WCAG 2.2 A/AA accessibility violations in either theme', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Find your own', {
      timeout: 15_000,
    });

    const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
    const lightResults = await new AxeBuilder({ page }).withTags(tags).analyze();

    await page.getByRole('button', { name: 'Dark mode' }).click();
    const darkResults = await new AxeBuilder({ page }).withTags(tags).analyze();

    expect(lightResults.violations).toEqual([]);
    expect(darkResults.violations).toEqual([]);
  });
});
