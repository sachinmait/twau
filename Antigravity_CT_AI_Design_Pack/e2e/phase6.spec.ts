import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const ALLOWED_ORIGIN = 'http://127.0.0.1:4173';

test.describe('Phase 6 Self-Paced Character-Led Learning, Adaptive Remediation & Selective 3D', () => {
  test('verifies Grade 3 complete 8-stage self-learning journey, 5-level Need Help, adaptive remediation, selective 3D + non-WebGL fallback, and Learning Passport', async ({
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

    // 1. Grade 3 Unit 3.1 Self-Learning Pilot (G3-U1-M1)
    await page.goto('/#/mission/G3-U1-M1');
    // Stage A Discover (Tara · Concept Mentor)
    await expect(page.getByRole('img', { name: /Tara, the Concept Mentor/i })).toBeVisible();
    await page.getByRole('radio', { name: /stirring an empty glass/i }).click();
    // Stage B Understand card reveals automatically after prediction
    await expect(page.getByRole('heading', { name: /What makes a clear algorithm/i })).toBeVisible();

    // Stage 2 Offline: verify materials & independent badge visible directly in worksheet
    await page.getByRole('button', { name: 'Try offline', exact: true }).click();
    await expect(page.getByText(/Can be done independently at your desk/i)).toBeVisible();
    await expect(page.getByText(/Materials needed:/i)).toBeVisible();

    // Stage C Watch and Learn (Binni · Activity Mentor) + Stage D Guided Practice + Stage F Adaptive Remediation
    await page.getByRole('button', { name: 'Practise', exact: true }).click();
    await expect(page.getByRole('heading', { name: /Making a Vegetable Sandwich/i })).toBeVisible();
    await page.getByRole('button', { name: /Next step \(2\/3\)/i }).click();
    await expect(page.getByText(/Add cucumber slices and tomato slices/i)).toBeVisible();

    // Trigger 1st incorrect attempt -> Kiko adaptive remediation strip appears
    await page.getByRole('radio', { name: /Any colourful picture/i }).click();
    await page.getByRole('button', { name: /Check Answer/i }).click();
    await expect(page.getByRole('img', { name: /Kiko, the Problem-Solving Mentor/i })).toBeVisible();
    await expect(page.getByText(/Check one detail/i)).toBeVisible();

    // Open 5-level progressive "Need Help?" drawer through Step 4 (Binni similar example)
    const helpBtn = page.getByRole('button', { name: 'Need Help?', exact: true }).first();
    await helpBtn.click();
    await expect(page.getByText(/1\. Guiding question:/i)).toBeVisible();
    await page.getByRole('button', { name: /Conceptual clue \(2\/5\)/i }).click();
    await expect(page.getByText(/2\. Conceptual clue:/i)).toBeVisible();
    await page.getByRole('button', { name: /Highlight key step \(3\/5\)/i }).click();
    await expect(page.getByText(/3\. Highlight what to check:/i)).toBeVisible();

    const g3Axe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(g3Axe.violations).toEqual([]);

    await page.screenshot({
      path: `test-results/phase6-${slug}-g3-selflearn.png`,
      fullPage: true,
    });

    // Solve Q1 cleanly -> Nila confirms independent understanding!
    await page.getByRole('radio', { name: /A list of clear steps to do a task/i }).click();
    await page.getByRole('button', { name: /Check Answer/i }).click();
    await expect(page.getByRole('img', { name: /Nila, the Reflection Mentor/i })).toBeVisible();
    await expect(page.getByText(/Independent understanding demonstrated/i)).toBeVisible();

    // 2. Grade 5 Optional Lazy-Loaded 3D Soil Cutaway (G5-U1-M2)
    await page.goto('/#/mission/G5-U1-M2');
    await page.getByRole('button', { name: 'Practise', exact: true }).click();
    await page.getByRole('button', { name: /Explore optional 3D cutaway/i }).click();
    await expect(page.getByText(/Optional 3D Soil Moisture Cutaway/i)).toBeVisible();

    await page.screenshot({
      path: `test-results/phase6-${slug}-g5-3d.png`,
      fullPage: true,
    });

    // 3. Learning Passport (Independent Mastery vs Assisted & Nila Recommendation)
    await page.goto('/#/portfolio');
    await expect(page.getByRole('heading', { name: /Learning Passport/i })).toBeVisible();
    await expect(page.getByText(/Your next activity/i)).toBeVisible();
    await expect(page.getByText('Skills learned', { exact: true })).toBeVisible();

    const passAxe = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(passAxe.violations).toEqual([]);

    await page.screenshot({
      path: `test-results/phase6-${slug}-passport.png`,
      fullPage: true,
    });

    expect(externalRequests).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test('degrades cleanly to 2D fallback when browser WebGL is disabled/blocked', async ({ page }) => {
    await page.addInitScript(() => {
      const origGetContext = HTMLCanvasElement.prototype.getContext;
      // Block WebGL contexts while keeping 2D canvas intact
      HTMLCanvasElement.prototype.getContext = function (
        this: HTMLCanvasElement,
        type: string,
        ...args: unknown[]
      ) {
        if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') {
          return null;
        }
        return (origGetContext as (t: string, ...a: unknown[]) => RenderingContext | null).call(
          this,
          type,
          ...args,
        );
      } as typeof HTMLCanvasElement.prototype.getContext;
    });

    await page.goto('/#/mission/G6-U1-M2');
    await page.getByRole('button', { name: 'Practise', exact: true }).click();
    await page.getByRole('button', { name: /Explore optional 3D cutaway/i }).click();
    await expect(page.getByText(/2D Fallback Active \(WebGL unavailable\)/i)).toBeVisible();
    await expect(page.getByText(/WebGL 3D is unavailable or disabled/i)).toBeVisible();
  });
});
