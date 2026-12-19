import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const ALLOWED_ORIGIN = 'http://127.0.0.1:4173';

test.describe('Phase 4 Grade 5 Data, Simulations & Real Local ML E2E', () => {
  test('verifies irrigation 29/30 boundary, sample-data.csv cleaning, real browser kNN classifier, skewed-to-balanced debiasing + fresh holdout, WCAG AA, and zero external requests', async ({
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

    // 1. G5-U1-M2 Irrigation strict threshold boundary (29 ON vs 30 OFF at threshold 30)
    await page.goto('/#/mission/G5-U1-M2');
    await page.getByRole('button', { name: 'Practise', exact: true }).click();
    await page.getByRole('button', { name: /Test 29%/i }).click();
    await expect(page.getByText(/29 < 30 → PUMP ON/i)).toBeVisible();
    await page.getByRole('button', { name: /Test 30%/i }).click();
    await expect(page.getByText(/30 < 30 → PUMP OFF/i)).toBeVisible();
    await page.getByRole('radio', { name: /At 29%, pump turned ON/i }).click();
    await page.getByRole('button', { name: /Verify Simulation & Answer/i }).click();
    await expect(page.locator('.banner', { hasText: /Exact boundary verified/i })).toBeVisible();

    const irrAxe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(irrAxe.violations).toEqual([]);

    await page.screenshot({
      path: `test-results/phase4-${slug}-irrigation.png`,
      fullPage: true,
    });

    // 2. G5-U2-M2 Data Cleaning Lab (content/sample-data.csv)
    await page.goto('/#/mission/G5-U2-M2');
    await page.getByRole('button', { name: 'Challenge', exact: true }).click();
    await page.locator('#clean-row-q2-3').selectOption('flag-missing');
    await page.locator('#clean-row-q2-4').selectOption('flag-impossible');
    await page.locator('#clean-row-q2-6').selectOption('remove-duplicate');
    await page.locator('#clean-row-q2-7').selectOption('keep-explainable-extreme');
    await page.getByRole('button', { name: /Verify Data Cleaning Decisions/i }).click();
    await expect(page.locator('.banner', { hasText: /30\.9°C/i })).toBeVisible();

    await page.screenshot({
      path: `test-results/phase4-${slug}-dataclean.png`,
      fullPage: true,
    });

    // 3. G5-U3-M2 Real Browser-Local Pixel Classifier (Paper vs Plastic)
    await page.goto('/#/mission/G5-U3-M2');
    await page.getByRole('button', { name: 'Challenge', exact: true }).click();
    await expect(page.getByText(/Practice and test examples are separate/i)).toBeVisible();
    await page.getByRole('button', { name: /Train the model/i }).click();
    await page.getByRole('button', { name: /Test new examples/i }).click();
    await expect(page.locator('caption', { hasText: /Prediction counts/i })).toBeVisible();
    await expect(page.getByText(/Nearby example agreement/i)).toBeVisible();
    await page.getByRole('radio', { name: /strictly disjoint/i }).click();
    await page.getByRole('button', { name: /Verify Local Model & Findings/i }).click();
    await expect(
      page.locator('.banner', { hasText: /Local kNN \(k=3\) trained on \d+ examples and tested on 6 disjoint items/i }),
    ).toBeVisible();

    const mlAxe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(mlAxe.violations).toEqual([]);

    await page.screenshot({
      path: `test-results/phase4-${slug}-classifier.png`,
      fullPage: true,
    });

    // 4. G5-U4-M3 Debiasing Challenge (Skewed -> Balanced >85% + Fresh Unseen Holdout)
    await page.goto('/#/mission/G5-U4-M3');
    await page.getByRole('button', { name: 'Challenge', exact: true }).click();
    // Evaluate skewed baseline first
    await page.getByRole('button', { name: /Train & Evaluate on Locked Benchmark/i }).click();
    await expect(page.getByText(/green-mango/i).first()).toBeVisible();
    // Now balance training set & run both Locked Benchmark and Fresh Unseen Holdout
    await page.getByRole('button', { name: /Select Diverse Balanced Set/i }).click();
    await page.getByRole('button', { name: /Train & Evaluate on Locked Benchmark/i }).click();
    await expect(page.getByText(/✓ Reached/i)).toBeVisible();
    await page.getByRole('button', { name: /Run Fresh Unseen Holdout/i }).click();
    await expect(page.getByText(/Fresh Unseen Holdout Results/i)).toBeVisible();
    await page.getByRole('radio', { name: /Balancing underrepresented subgroups/i }).click();
    await page.getByRole('button', { name: /Verify Fairness Audit/i }).click();
    await expect(page.locator('.banner', { hasText: /Debiasing verified/i })).toBeVisible();

    const fairAxe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(fairAxe.violations).toEqual([]);

    await page.screenshot({
      path: `test-results/phase4-${slug}-fairness.png`,
      fullPage: true,
    });

    // 5. Quick render check on remaining Grade 5 routes (ecosystem, sample-classifier fixture, ethics, audit fair capstone)
    for (const missionId of ['G5-U1-M1', 'G5-U3-M1', 'G5-U4-M2', 'G5-U4-M4']) {
      await page.goto(`/#/mission/${missionId}`);
      await page.getByRole('button', { name: 'Practise', exact: true }).click();
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    }

    expect(externalRequests).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
