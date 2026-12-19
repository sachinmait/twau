import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const ALLOWED_ORIGIN = 'http://127.0.0.1:4173';

test.describe('Phase 5 Grade 6 AI Systems, Ethics & Capstone E2E (59/59 Coverage)', () => {
  test('verifies 3x3 edge filter, weighted neural vote, 3:1 next-word frequency, fact-checker Insufficient Evidence, Capstone 49 vs 50 observations & 2 vs 3 risks, WCAG AA, and zero external requests', async ({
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

    // 1. G6-U1-M1 Pixel Matrix & 3x3 Edge Kernel
    await page.goto('/#/mission/G6-U1-M1');
    await page.getByRole('button', { name: '3. Play', exact: true }).click();
    await page.getByRole('button', { name: /Row 1 Column 1 brightness 0/i }).click();
    await page.getByRole('radio', { name: /contained ALL 9s/i }).click();
    await page.getByRole('button', { name: /Verify Matrix Filter & Answer/i }).click();
    await expect(page.locator('.banner', { hasText: /Vertical Edge Filter verified/i })).toBeVisible();

    const peAxe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(peAxe.violations).toEqual([]);

    await page.screenshot({
      path: `test-results/phase5-${slug}-pixels.png`,
      fullPage: true,
    });

    // 2. G6-U1-M2 Weighted Neural Vote Layer
    await page.goto('/#/mission/G6-U1-M2');
    await page.getByRole('button', { name: '3. Play', exact: true }).click();
    await page.getByRole('slider', { name: /Weight for Top Closed Loop/i }).fill('2');
    await expect(page.getByText(/ACTIVATED: Loop-and-Stem Shape/i).first()).toBeVisible();
    await page.getByRole('radio', { name: /weighted sum rose from 2 to 3/i }).click();
    await page.getByRole('button', { name: /Verify Weighted Vote & Answer/i }).click();
    await expect(page.locator('.banner', { hasText: /Weighted sum verified/i })).toBeVisible();

    await page.screenshot({
      path: `test-results/phase5-${slug}-neural.png`,
      fullPage: true,
    });

    // 3. G6-U2-M1 Next-Word 3:1 Frequency Predictor
    await page.goto('/#/mission/G6-U2-M1');
    await page.getByRole('button', { name: '4. Challenge', exact: true }).click();
    await expect(page.getByText('75%', { exact: true })).toBeVisible();
    await expect(page.getByText('25%', { exact: true })).toBeVisible();
    const sampleBtn = page.getByRole('button', { name: /Sample Next Word \(Seeded\)/i });
    await sampleBtn.click();
    await sampleBtn.click();
    await page.getByRole('radio', { name: /statistical counts in training text/i }).click();
    await page.getByRole('button', { name: /Verify Frequency Model & Answer/i }).click();
    await expect(page.locator('.banner', { hasText: /Next-word frequency model verified/i })).toBeVisible();

    await page.screenshot({
      path: `test-results/phase5-${slug}-textpredict.png`,
      fullPage: true,
    });

    // 4. G6-U2-M2 AI Fact-Checker Lab (including Insufficient Evidence!)
    await page.goto('/#/mission/G6-U2-M2');
    await page.getByRole('button', { name: '4. Challenge', exact: true }).click();
    await page.locator('#fc-v-q2-c1').selectOption('supported');
    await page.locator('#fc-s-q2-c1').selectOption('s1');
    await page.locator('#fc-v-q2-c2').selectOption('contradicted');
    await page.locator('#fc-s-q2-c2').selectOption('s2');
    await page.locator('#fc-v-q2-c3').selectOption('contradicted');
    await page.locator('#fc-s-q2-c3').selectOption('s3');
    await page.locator('#fc-v-q2-c4').selectOption('insufficient-evidence');
    await page.locator('#fc-s-q2-c4').selectOption('none');
    await page.getByRole('button', { name: /Verify Fact-Check Table/i }).click();
    await expect(page.locator('.banner', { hasText: /All 4 claims verified/i })).toBeVisible();

    const fcAxe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(fcAxe.violations).toEqual([]);

    await page.screenshot({
      path: `test-results/phase5-${slug}-factcheck.png`,
      fullPage: true,
    });

    // 5. G6-U4-M2 Community Capstone Data Gathering (Exact 49 vs 50 boundary + safe CSV)
    await page.goto('/#/mission/G6-U4-M2');
    await page.getByRole('button', { name: '4. Challenge', exact: true }).click();
    const csv49 = [
      'label,category,value',
      ...Array.from({ length: 49 }, (_, i) => `Bin-Obs-${i + 1},Morning,${10 + (i % 8)}`),
    ].join('\n');
    await page.locator('#cap-csv-q2').fill(csv49);
    await page.getByRole('button', { name: /Validate & Append CSV Rows/i }).click();
    await page.getByRole('button', { name: /Validate & Save Capstone Phase/i }).click();
    await expect(page.locator('.banner', { hasText: /49 \/ 50 real non-identifying/i })).toBeVisible();

    // Add 50th genuine observation + consent + provenance -> passes!
    await page.locator('#cap-obs-l-q2').fill('Bin-Obs-50');
    await page.getByRole('button', { name: /Add Row/i }).click();
    await page.getByLabel(/confirm every observation is de-identified/i).check();
    await page.locator('#cap-src-q2').fill('Counted school recycling bins over 2 weeks with teacher.');
    await page.getByRole('button', { name: /Validate & Save Capstone Phase/i }).click();
    await expect(page.locator('.banner', { hasText: /Capstone Data validated: 50/i })).toBeVisible();

    const capAxe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(capAxe.violations).toEqual([]);

    await page.screenshot({
      path: `test-results/phase5-${slug}-capstone-data.png`,
      fullPage: true,
    });

    // 6. G6-U4-M4 Capstone Risk Register (Exact 2 vs 3 boundary)
    await page.goto('/#/mission/G6-U4-M4');
    await page.getByRole('button', { name: '4. Challenge', exact: true }).click();
    const addRisk = async (risk: string, grp: string, mit: string) => {
      await page.getByLabel(/Failure or fairness risk description/i).fill(risk);
      await page.getByLabel(/Affected group or situation/i).fill(grp);
      await page.getByLabel(/Human safeguard or mitigation/i).fill(mit);
      await page.getByRole('button', { name: /Add Risk & Mitigation Row/i }).click();
    };
    await addRisk('Dim hallway shade lowers luminance', 'Shaded bins', 'Weekly student visual check');
    await addRisk('Color-only cues exclude some readers', 'Color-blind students', 'Add text labels & icons');
    await page.getByRole('button', { name: /Validate & Save Capstone Phase/i }).click();
    await expect(page.locator('.banner', { hasText: /2 \/ 3 complete failure/i })).toBeVisible();

    await addRisk('Rainy day shifts waste weights', 'Outdoor courtyard', 'Teacher reviews daily spikes');
    await page.getByRole('button', { name: /Validate & Save Capstone Phase/i }).click();
    await expect(page.locator('.banner', { hasText: /3 distinct failure\/fairness risks/i })).toBeVisible();

    // 7. Render check across all remaining Grade 6 missions (ensuring 14/14 playable)
    for (const missionId of [
      'G6-U1-M3',
      'G6-U2-M3',
      'G6-U3-M1',
      'G6-U3-M2',
      'G6-U3-M3',
      'G6-U4-M1',
      'G6-U4-M3',
      'G6-U4-M5',
    ]) {
      await page.goto(`/#/mission/${missionId}`);
      await page.getByRole('button', { name: '3. Play', exact: true }).click();
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    }

    expect(externalRequests).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
});
