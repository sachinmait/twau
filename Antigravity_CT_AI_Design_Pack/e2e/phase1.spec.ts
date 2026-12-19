import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const ALLOWED_ORIGIN = 'http://127.0.0.1:4173';

test.describe('Learner Experience Foundation Verification', () => {
  test('learner-first home, family resources, hash routing, accessibility, and local-only requests', async ({
    page,
  }, testInfo) => {
    const externalRequests: string[] = [];
    const consoleErrors: string[] = [];

    page.on('request', (req) => {
      const url = req.url();
      if (!url.startsWith(ALLOWED_ORIGIN) && !url.startsWith('data:') && !url.startsWith('blob:')) {
        externalRequests.push(url);
      }
    });
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      consoleErrors.push(err.message);
    });

    // Home learning worlds and family/teacher access
    await page.goto('/#/');
    await expect(page.getByRole('heading', { name: /Your next big idea starts here/i })).toBeVisible();
    await expect(page.getByRole('article', { name: /Nature & Logic Explorers/i })).toBeVisible();
    await expect(page.getByRole('article', { name: /Code & Pattern Builders/i })).toBeVisible();
    await expect(page.getByRole('article', { name: /Data & AI Investigators/i })).toBeVisible();
    await expect(page.getByRole('article', { name: /Responsible AI Innovators/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /For teachers and parents/i })).toBeVisible();

    // Run axe WCAG 2.2 AA check on Home
    const homeAxe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(homeAxe.violations).toEqual([]);

    const projectSlug = testInfo.project.name;
    await page.screenshot({
      path: `test-results/phase1-${projectSlug}-home.png`,
      fullPage: true,
    });

    // Grade 3 hub + reload check
    await page.goto('/#/grade/3');
    await expect(page).toHaveURL(/#\/grade\/3$/);
    await expect(page.getByRole('heading', { name: 'Nature & Logic Explorers' })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Nature & Logic Explorers' })).toBeVisible();

    const gradeAxe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(gradeAxe.violations).toEqual([]);

    await page.screenshot({
      path: `test-results/phase1-${projectSlug}-grade3.png`,
      fullPage: true,
    });

    // Teacher, Passport, Settings, and Invalid Route
    await page.goto('/#/teacher');
    await expect(
      page.getByRole('heading', { name: /Teacher & Parent Facilitation Guide/i, level: 1 }),
    ).toBeVisible();
    await page.goto('/#/portfolio');
    await expect(page.getByRole('heading', { name: /Passport/i, level: 1 })).toBeVisible();
    await page.goto('/#/settings');
    await expect(
      page.getByRole('heading', { name: /Preferences, Accessibility/i, level: 1 }),
    ).toBeVisible();
    const settingsAxe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(settingsAxe.violations).toEqual([]);

    await page.goto('/#/mission/NOT-A-MISSION');
    await expect(
      page.getByRole('heading', { name: /Mission ID not found/i, level: 1 }),
    ).toBeVisible();

    // Verify no horizontal document overflow on mobile/desktop
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    expect(hasOverflow).toBe(false);

    // Zero external network requests & zero console errors
    expect(externalRequests).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
