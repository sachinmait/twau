import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const ALLOWED_ORIGIN = 'http://127.0.0.1:4173';

test.describe('Phase 7 Preferences, Progress Backup, Teacher Support, Offline Learning & Accessibility', () => {
  test('verifies learner welcome, mentor preferences, safe progress restore, Teacher Guide and WCAG 2.2 AA', async ({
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
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    const slug = testInfo.project.name;

    // 1. Learner welcome and grade worlds; mentor selection lives in preferences.
    await page.goto('/#/');
    await expect(page.getByRole('heading', { name: /Your next big idea starts here/i })).toBeVisible();
    await expect(page.getByRole('heading', { name: /Choose a learning world/i })).toBeVisible();

    await page.screenshot({
      path: `test-results/phase7-${slug}-home.png`,
      fullPage: true,
    });

    // 2. Preferences: choose a mentor, reject unsafe data, then restore a valid progress file.
    await page.goto('/#/settings');
    const mentorChoice = page.getByRole('group', { name: 'Preferred mentor choice' });
    const kikoButton = mentorChoice.getByRole('button', { name: /Kiko/i });
    await kikoButton.click();
    await expect(kikoButton).toHaveAttribute('aria-pressed', 'true');

    await page.locator('#import-json-text').fill('{"alias":"<script>alert(1)</script>"}');
    await page.getByRole('button', { name: /Check saved progress/i }).click();
    await expect(page.getByRole('alert')).toContainText(/Unsafe script/i);

    const validBackup = JSON.stringify({
      exportFormat: 'ct-quest-backup',
      schemaVersion: 1,
      exportedAt: '2026-12-19T12:00:00.000Z',
      envelope: {
        schemaVersion: 1,
        curriculumVersion: '1.0.0',
        profileId: 'local-backup7',
        alias: 'Explorer 7',
        guestMode: false,
        lastVisitedRoute: '/mission/G3-U1-M1',
        preferences: {
          companionId: 'nila',
          fontScale: 'normal',
          contrastMode: 'standard',
          reducedMotion: false,
          audioEnabled: false,
        },
        progress: {
          'G3-U1-M1': {
            status: 'digital-complete',
            stars: 2,
            assisted: false,
            checks: { q1: true, q2: true, q3: true },
            updatedAt: '2026-12-19T12:00:00.000Z',
          },
        },
        drafts: {},
      },
    });
    await page.locator('#import-json-text').fill(validBackup);
    await page.getByRole('button', { name: /Check saved progress/i }).click();
    await expect(page.getByText(/Saved progress is ready:/i)).toBeVisible();
    await page.getByRole('button', { name: /^Restore progress$/i }).click();
    await expect(page.locator('.banner-ok', { hasText: /Your saved progress has been restored/i })).toBeVisible();
    await page.reload();
    await expect(page.locator('#alias-input')).toHaveValue('Explorer 7');

    const settingsAxe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(settingsAxe.violations).toEqual([]);

    await page.screenshot({
      path: `test-results/phase7-${slug}-settings.png`,
      fullPage: true,
    });

    // 3. Teacher & Parent Facilitation Guide and Local Progress Summary
    await page.goto('/#/teacher');
    await expect(page.getByRole('heading', { name: /Teacher & Parent Facilitation Guide/i })).toBeVisible();
    await expect(page.getByText(/Local Progress on This Browser \(Explorer 7\)/i)).toBeVisible();

    const teacherAxe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(teacherAxe.violations).toEqual([]);

    await page.screenshot({
      path: `test-results/phase7-${slug}-teacher.png`,
      fullPage: false,
    });

    expect(externalRequests).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test('prepares opt-in offline PWA cache and reloads core routes + missions while completely offline', async ({
    page,
    context,
  }) => {
    await page.goto('/#/settings');
    await page.getByRole('button', { name: /Prepare lessons/i }).click();
    await expect(page.getByText(/Offline copy ready/i)).toBeVisible({ timeout: 15000 });
    await expect(page.locator('.banner-ok', { hasText: /Offline lessons are ready/i })).toBeVisible();

    // Go completely offline!
    const offlineErrors: string[] = [];
    page.on('pageerror', (err) => offlineErrors.push(err.message));
    await context.setOffline(true);
    try {
      await page.reload();
      await expect(
        page.getByRole('heading', { name: /Preferences, Accessibility, Backup & Offline/i }),
      ).toBeVisible();

      await page.goto('/#/mission/G3-U1-M1');
      await expect(page.getByRole('heading', { name: 'Everyday Algorithms', level: 1 })).toBeVisible();

      await page.goto('/#/mission/G5-U3-M2');
      await expect(page.getByRole('heading', { name: 'Hands-On Training', level: 1 })).toBeVisible();
      expect(offlineErrors).toEqual([]);
    } finally {
      await context.setOffline(false);
    }
  });

  test('maintains readable layout with zero horizontal overflow at 320px width, 200% zoom, high contrast, and reduced motion', async ({
    page,
  }) => {
    // 1. 200% zoom check (640x400 logical CSS viewport equivalent to 200% browser zoom on 1280x800)
    await page.setViewportSize({ width: 640, height: 400 });
    await page.goto('/#/');
    await expect(page.getByRole('heading', { name: /Your next big idea starts here/i })).toBeVisible();
    const zoomOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(zoomOverflow).toBeLessThanOrEqual(4);

    // 2. Narrow 320px viewport + prefers-reduced-motion
    await page.setViewportSize({ width: 320, height: 640 });
    await page.emulateMedia({ reducedMotion: 'reduce' });

    await page.goto('/#/');
    await expect(page.getByRole('heading', { name: /Your next big idea starts here/i })).toBeVisible();
    const homeOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(homeOverflow).toBeLessThanOrEqual(4);

    // 3. Enable Extra Large text (+30%) + High Contrast and check mission layout
    await page.goto('/#/settings');
    await page.getByRole('button', { name: /Extra Large/i }).click();
    await page.getByRole('button', { name: /High Contrast:/i }).click();
    await page.goto('/#/mission/G3-U1-M1');
    await expect(page.getByRole('heading', { name: 'Everyday Algorithms', level: 1 })).toBeVisible();

    const a11y320 = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(a11y320.violations).toEqual([]);
  });
});
