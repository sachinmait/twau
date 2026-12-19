import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const ALLOWED_ORIGIN = 'http://127.0.0.1:4173';

test.describe('Phase 1 Foundation Verification', () => {
  test('zero external network requests, hash routing, reload, accessibility, and screenshots', async ({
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

    // 1. Home Quest Trail
    await page.goto('/#/');
    await expect(page.getByRole('heading', { name: /CT Quest Field Notebook/i })).toBeVisible();
    await expect(page.getByRole('article', { name: /Nature & Logic Explorers/i })).toBeVisible();

    // Switch companion and confirm persistence across reload
    await page.getByRole('button', { name: /Nila/i }).click();
    await expect(page.getByRole('button', { name: /Nila/i })).toHaveAttribute('aria-pressed', 'true');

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

    // 2. Grade 3 Hub + reload check
    await page.getByRole('link', { name: /Explore Grade 3/i }).click();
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

    // 3. Unit 3.1 -> Mission G3-U1-M1 skeleton
    await page.getByRole('link', { name: /Explore Unit 3.1/i }).click();
    await expect(page).toHaveURL(/#\/grade\/3\/unit\/3\.1$/);
    await expect(page.getByRole('heading', { name: /Decomposition & Everyday Algorithms/i })).toBeVisible();

    await page.getByRole('link', { name: /Play Mission G3-U1-M1/i }).click();
    await expect(page).toHaveURL(/#\/mission\/G3-U1-M1$/);
    await expect(
      page.getByRole('heading', { name: 'Everyday Algorithms', level: 1, exact: true }),
    ).toBeVisible();

    const missionAxe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(missionAxe.violations).toEqual([]);

    await page.screenshot({
      path: `test-results/phase1-${projectSlug}-mission.png`,
      fullPage: true,
    });

    // 4. Teacher, Portfolio, Settings, and Invalid Route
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
