import AxeBuilder from '@axe-core/playwright';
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

test('all public routes render a page heading', async ({ page }) => {
  test.setTimeout(120_000);

  for (const route of publicRoutes) {
    await page.goto(route, { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('heading', { level: 1 }).first(), route).toBeVisible();
  }
});

test('representative public pages fit the 320–1440px responsive range', async ({ page }) => {
  test.setTimeout(300_000);
  const widths = [320, 390, 768, 1024, 1440];
  const routes = [
    '/',
    '/destinations',
    '/destinations/angkor-wat',
    '/tour-packages',
    '/trips/angkor-cultural-discovery',
    '/about',
    '/contact',
  ];

  for (const locale of ['en', 'km'] as const) {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    if (locale === 'km') {
      await page.getByRole('button', { name: /Switch language to Khmer/ }).click();
    }
    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      for (const route of routes) {
        await page.goto(route, { waitUntil: 'domcontentloaded' });
        await expect(page.locator('html')).toHaveAttribute('lang', locale);
        const documentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
        if (documentWidth > width) {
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
                  text: (htmlElement.innerText ?? '').slice(0, 48),
                  left: Math.round(rect.left),
                  right: Math.round(rect.right),
                  width: Math.round(rect.width),
                  viewportWidth,
                };
              })
              .filter((element) => element.right > viewportWidth + 1 || element.left < -1)
              .slice(0, 20);
          });
          console.log(
            `Responsive overflow ${locale} ${route} at ${width}px: ${JSON.stringify(overflowElements)}`,
          );
        }
        expect(documentWidth, `${locale} ${route} at ${width}px`).toBeLessThanOrEqual(width);
      }
    }
  }
});

test('all public routes pass WCAG 2.2 A/AA axe checks in light and dark themes', async ({
  page,
}) => {
  test.setTimeout(300_000);
  const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

  for (const theme of ['light', 'dark'] as const) {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    if (theme === 'dark') {
      await page.getByRole('button', { name: 'Dark mode' }).click();
    } else {
      const lightModeButton = page.getByRole('button', { name: 'Light mode' });
      if (await lightModeButton.count()) {
        await lightModeButton.click();
      }
    }
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);

    for (const route of publicRoutes) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await expect(
        page.getByRole('heading', { level: 1 }).first(),
        `${theme}: ${route}`,
      ).toBeVisible();
      const results = await new AxeBuilder({ page }).withTags(tags).analyze();
      expect(
        results.violations.map((violation) => ({
          id: violation.id,
          impact: violation.impact,
          targets: violation.nodes.map((node) => node.target),
        })),
        `${theme}: ${route}`,
      ).toEqual([]);
    }
  }
});

test('all public routes render with the Khmer locale applied', async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: /Switch language to Khmer/ }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'km');
  await expect(page.getByText('ព្រះរាជាណាចក្រអច្ឆរិយៈ')).toBeVisible();

  for (const route of publicRoutes) {
    await page.goto(route, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('lang', 'km');
    await expect(page.getByRole('heading', { level: 1 }).first(), route).toBeVisible();
  }
});
