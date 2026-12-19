import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const ALLOWED_ORIGIN = 'http://127.0.0.1:4173';

test.describe('Phase 2 Grade 3 Unit 3.1 Vertical Slice E2E', () => {
  test('complete G3-U1-M1 journey, keyboard reorder, draft resume, G3-U1-M3 grid collision & win, G3-U1-M4 6-step flowchart, print CSS, zero external requests', async ({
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

    // 1. Open G3-U1-M1: Connect -> Offline -> Play
    await page.goto('/#/mission/G3-U1-M1');
    await expect(page.getByRole('heading', { name: 'Everyday Algorithms', level: 1 })).toBeVisible();

    // Connect prediction
    await page.getByRole('radio', { name: /empty glass/i }).click();
    await expect(page.locator('.banner', { hasText: /Some steps have strict prerequisites/i })).toBeVisible();

    // Offline step — record observation without pretending screen replaces offline hours
    await page.getByRole('button', { name: '2. Offline', exact: true }).click();
    await page.getByRole('button', { name: /Getting a clean glass had to come first/i }).click();
    await expect(page.locator('#offline-obs-input')).toHaveValue(/clean glass/i);

    // Play step: q1 choice + q2 reorder using keyboard ArrowUp/ArrowDown + tap-to-swap
    await page.getByRole('button', { name: '3. Play', exact: true }).click();
    await page.getByRole('radio', { name: /A list of clear steps to do a task/i }).click();
    await page.getByRole('button', { name: /Check Answer/i }).click();
    await expect(page.locator('.banner', { hasText: /An algorithm is a list of clear steps/i })).toBeVisible();

    // Test keyboard ArrowUp/ArrowDown on first reorder card
    const firstCardBtn = page.locator('.reorder-select-btn').first();
    const initialFirstText = await firstCardBtn.locator('.reorder-card-text').textContent();
    await firstCardBtn.focus();
    await page.keyboard.press('ArrowDown');
    const secondCardText = await page
      .locator('.reorder-select-btn')
      .nth(1)
      .locator('.reorder-card-text')
      .textContent();
    expect(secondCardText).toBe(initialFirstText);

    // Arrange q2 into a valid alternate order: glass -> sugar -> lemon -> water -> mix -> serve
    const desiredLemon = [
      'Get a clean glass',
      'Add sugar (if using this recipe)',
      'Add lemon juice',
      'Pour water into the clean glass',
      'Stir the drink',
      'Serve the drink',
    ];
    for (let targetIdx = 0; targetIdx < desiredLemon.length; targetIdx += 1) {
      const label = desiredLemon[targetIdx]!;
      const texts = await page.locator('.reorder-card-text').allTextContents();
      const currentIdx = texts.indexOf(label);
      if (currentIdx !== targetIdx && currentIdx >= 0) {
        // Tap-to-swap accessibility test!
        await page.locator('.reorder-select-btn').nth(currentIdx).click();
        await page.locator('.reorder-select-btn').nth(targetIdx).click();
      }
    }
    await page.getByRole('button', { name: /Check Sequence/i }).click();
    await expect(
      page.locator('.banner', { hasText: /Every prerequisite rule is satisfied/i }),
    ).toBeVisible();

    await page.screenshot({
      path: `test-results/phase2-${slug}-m1-sequence.png`,
      fullPage: true,
    });

    // Reload browser and confirm local draft & check state resumed!
    await page.reload();
    await expect(page.getByText(/Saved on this browser/i)).toBeVisible();
    await expect(
      page.locator('.banner', { hasText: /Every prerequisite rule is satisfied/i }),
    ).toBeVisible();

    // Challenge step: q3 seed planting
    await page.getByRole('button', { name: '4. Challenge', exact: true }).click();
    const desiredSeed = [
      'Get a pot',
      'Add soil to the pot',
      'Put the seed in the soil',
      'Cover the seed with soil',
      'Water gently',
    ];
    for (let targetIdx = 0; targetIdx < desiredSeed.length; targetIdx += 1) {
      const label = desiredSeed[targetIdx]!;
      const texts = await page.locator('.reorder-card-text').allTextContents();
      const currentIdx = texts.indexOf(label);
      if (currentIdx !== targetIdx && currentIdx >= 0) {
        await page.locator('.reorder-select-btn').nth(currentIdx).click();
        await page.locator('.reorder-select-btn').nth(targetIdx).click();
      }
    }
    await page.getByRole('button', { name: /Check Sequence/i }).click();
    await expect(page.locator('.banner', { hasText: /applied step-by-step algorithm thinking/i })).toBeVisible();

    // Reflect step: q4
    await page.getByRole('button', { name: '5. Reflect', exact: true }).click();
    await page.getByRole('button', { name: /Get a clean glass must come before Pour water/i }).click();
    await page.getByRole('button', { name: /Save Reflection/i }).click();
    await expect(page.getByText(/Reflection saved in your notebook/i)).toBeVisible();

    // Artifact step: q5 flowchart (test validation <3 then add 3 and save)
    await page.getByRole('button', { name: '6. Artifact', exact: true }).click();
    await page.getByRole('button', { name: /Save Flowchart Artifact/i }).click();
    await expect(page.getByText(/between 3 and 6 steps/i)).toBeVisible();

    await page.getByRole('button', { name: 'Get a clean glass' }).click();
    await page.getByRole('button', { name: 'Pour clean water' }).click();
    await page.getByRole('button', { name: 'Squeeze lemon juice' }).click();
    await page.getByRole('button', { name: 'Serve the drink' }).click();
    await page.getByRole('button', { name: /Save Flowchart Artifact/i }).click();
    await expect(page.getByText(/Illustrated flowchart saved/i)).toBeVisible();

    await page.screenshot({
      path: `test-results/phase2-${slug}-m1-flowchart.png`,
      fullPage: true,
    });

    // Review My Work + Print Media Check
    await page.getByRole('button', { name: /Review Complete Worksheet/i }).click();
    await expect(page.getByRole('heading', { name: /Review My Work/i })).toBeVisible();
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('.site-header')).toBeHidden();
    await page.emulateMedia({ media: 'screen' });

    // 2. Open G3-U1-M3 Grid Navigation: verify collision at (1,0), then win with Down -> Right -> Right
    await page.goto('/#/mission/G3-U1-M3');
    await page.getByRole('button', { name: '3. Play', exact: true }).click();

    // Trigger obstacle collision first
    await page.getByRole('button', { name: 'Right', exact: true }).click();
    await page.getByRole('button', { name: /Run & Check Path/i }).click();
    await expect(
      page.locator('.banner', { hasText: /bumped into garden rock at \(1, 0\)/i }),
    ).toBeVisible();

    // Clear and run winning sequence: Down -> Right -> Right
    await page.getByRole('button', { name: 'Clear', exact: true }).click();
    await page.getByRole('button', { name: 'Down', exact: true }).click();
    await page.getByRole('button', { name: 'Right', exact: true }).click();
    await page.getByRole('button', { name: 'Right', exact: true }).click();
    await page.getByRole('button', { name: /Run & Check Path/i }).click();
    await expect(
      page.locator('.banner', { hasText: /Goal reached in 3 steps at \(2, 1\)/i }),
    ).toBeVisible();

    // Axe WCAG 2.2 AA check on Grid Lab
    const gridAxe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(gridAxe.violations).toEqual([]);

    await page.screenshot({
      path: `test-results/phase2-${slug}-m3-grid.png`,
      fullPage: true,
    });

    // 3. Open G3-U1-M4 Six-Step Nature Flowchart Artifact validation
    await page.goto('/#/mission/G3-U1-M4');
    await page.getByRole('button', { name: '6. Artifact', exact: true }).click();
    for (const label of [
      'Prepare clean garden pot with soil',
      'Plant bean seed at gentle depth',
      'Water soil gently',
      'Place pot in warm morning sunlight',
      'Root anchors and green shoot sprouts',
      'Healthy leaves and flower bloom',
    ]) {
      await page.getByRole('button', { name: label }).click();
    }
    await page.getByRole('button', { name: /Save Flowchart Artifact/i }).click();
    await expect(page.getByText(/Illustrated flowchart saved/i)).toBeVisible();

    // Check Portfolio shows saved artifacts & Home shows "Continue where you left off"
    await page.goto('/#/portfolio');
    await expect(page.getByRole('heading', { name: /Saved Mission Artifacts/i })).toBeVisible();
    await page.screenshot({
      path: `test-results/phase2-${slug}-portfolio.png`,
      fullPage: true,
    });

    await page.goto('/#/');
    await expect(page.getByRole('link', { name: /Continue where you left off/i })).toBeVisible();

    expect(externalRequests).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test('remains playable when browser localStorage is blocked (storage-denied guest fallback)', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new Error('SecurityError: storage denied');
        },
      });
    });

    await page.goto('/#/mission/G3-U1-M1');
    await expect(page.getByText(/Guest session active/i)).toBeVisible();
    await page.getByRole('button', { name: '3. Play', exact: true }).click();
    await page.getByRole('radio', { name: /A list of clear steps to do a task/i }).click();
    await page.getByRole('button', { name: /Check Answer/i }).click();
    await expect(page.locator('.banner', { hasText: /An algorithm is a list of clear steps/i })).toBeVisible();
  });
});
