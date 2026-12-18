import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test.describe('Public website', () => {
  test('renders the landing page and supports light/dark theme switching', async ({ page }) => {
    page.on('console', (message) => console.log('BROWSER_CONSOLE', message.type(), message.text()));
    page.on('pageerror', (error) => console.log('BROWSER_PAGE_ERROR', error.message));
    page.on('requestfailed', (request) =>
      console.log('BROWSER_REQUEST_FAILED', request.url(), request.failure()?.errorText),
    );

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2_000);
    console.log('BROWSER_BODY_TEXT', await page.locator('body').innerText());
    console.log('BROWSER_ROOT_HTML', await page.locator('ctb-root').innerHTML());

    await expect(page.getByRole('heading', { level: 1 })).toContainText('Find your own', {
      timeout: 15_000,
    });

    const themeToggle = page.getByRole('button', { name: 'Toggle color theme' });
    await expect(themeToggle).toHaveAttribute('aria-pressed', 'false');
    await themeToggle.click();

    await expect(themeToggle).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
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

  test('has no automated WCAG 2.2 A/AA accessibility violations on the landing page', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Find your own', {
      timeout: 15_000,
    });

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze();

    expect(results.violations).toEqual([]);
  });
});
